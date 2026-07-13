import { useEffect, useState, useCallback, useMemo } from "react";
import { useTranslation } from "react-i18next";
import {
  getAdminOverview,
  getAdminUsers,
  updateUserStatus,
  getOwnerRequestsAdmin,
  approveOwnerRequestAdmin,
  rejectOwnerRequestAdmin,
  getAllRecipeRequestsAdmin,
  approveRecipeRequestAdmin,
  rejectRecipeRequestAdmin,
  updateRecipeRequestAdmin,
  getAllOrdersAdmin,
  getSettlementSummary,
  getUnsettledOrdersForRestaurant,
  settleRestaurantOrders,
  getRestaurants,
  getImageUrl,
} from "../services/api";
import { buildWhatsAppLink, ownerRequestAdminMessage } from "../services/whatsapp";
import PotStatus from "../components/PotStatus";
import AdminSidebar from "../components/AdminSidebar";
import TopNavbar from "../components/TopNavbar";

const TABS = ["Overview", "Users", "Owner Requests", "Recipe Requests", "Orders", "Settlements"];

const TAB_LABEL_KEYS = {
  "Overview": "adminDashboard.tabOverview",
  "Users": "adminDashboard.tabUsers",
  "Owner Requests": "adminDashboard.tabOwnerRequests",
  "Recipe Requests": "adminDashboard.tabRecipeRequests",
  "Orders": "adminDashboard.tabOrders",
  "Settlements": "adminDashboard.tabSettlements",
};

const ORDER_STATUS_COLORS = {
  pending: "var(--pepper-dark)",
  accepted: "var(--palmwine-dark)",
  preparing: "var(--palmwine-dark)",
  delivering: "var(--palmwine-dark)",
  completed: "var(--cassava)",
  cancelled: "var(--muted)",
};

export default function AdminDashboard() {
  const { t } = useTranslation();
  const [tab, setTab] = useState("Overview");

  const [overview, setOverview] = useState(null);
  const [users, setUsers] = useState([]);
  const [ownerRequests, setOwnerRequests] = useState([]);
  const [recipeRequests, setRecipeRequests] = useState([]);
  const [orders, setOrders] = useState([]);
  const [settlements, setSettlements] = useState([]);
  const [restaurantCount, setRestaurantCount] = useState(null);
  const [expandedRestaurantId, setExpandedRestaurantId] = useState(null);
  const [unsettledOrders, setUnsettledOrders] = useState([]);
  const [settling, setSettling] = useState(null);
  const [loading, setLoading] = useState(true);
  const [actionMessage, setActionMessage] = useState(null);

  const [userRoleFilter, setUserRoleFilter] = useState("all");
  const [userStatusFilter, setUserStatusFilter] = useState("all");
  const [orderStatusFilter, setOrderStatusFilter] = useState("all");

  const loadAll = useCallback(async () => {
    try {
      const [ov, us, or_, rr, ord, settle, rest] = await Promise.all([
        getAdminOverview(),
        getAdminUsers(),
        getOwnerRequestsAdmin(),
        getAllRecipeRequestsAdmin(),
        getAllOrdersAdmin(),
        getSettlementSummary(),
        getRestaurants().catch(() => null),
      ]);

      setOverview(ov?.data || null);
      setUsers(us?.data || []);
      setOwnerRequests(or_?.data || []);
      setRecipeRequests(rr?.data || []);
      setOrders(ord?.data || []);
      setSettlements(settle?.data || []);

      if (rest) {
        const list = Array.isArray(rest) ? rest : rest?.data || [];
        setRestaurantCount(list.length);
      }
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { loadAll(); }, [loadAll]);

  const flash = (text, type = "success") => {
    setActionMessage({ text, type });
    setTimeout(() => setActionMessage(null), 3000);
  };

  const handleToggleUserStatus = async (user) => {
    const newStatus = user.status === "active" ? "suspended" : "active";
    try {
      await updateUserStatus(user.id, newStatus);
      setUsers((prev) => prev.map((u) => (u.id === user.id ? { ...u, status: newStatus } : u)));
      flash(t("adminDashboard.userStatusChanged", { username: user.username, status: t(`status.${newStatus}`) }));
    } catch (error) {
      console.error(error);
      flash(t("adminDashboard.userUpdateError"), "error");
    }
  };

  const [ownerReasons, setOwnerReasons] = useState({});

  const handleOwnerRequest = async (id, action) => {
    const reason = (ownerReasons[id] || "").trim();

    if (!reason) {
      flash(t("adminDashboard.reasonRequired"), "error");
      return;
    }

    try {
      if (action === "approve") await approveOwnerRequestAdmin(id, reason);
      else await rejectOwnerRequestAdmin(id, reason);

      setOwnerRequests((prev) =>
        prev.map((r) => (r.id === id ? { ...r, status: action === "approve" ? "approved" : "rejected", admin_reason: reason } : r))
      );
      flash(action === "approve" ? t("adminDashboard.ownerRequestApproved") : t("adminDashboard.ownerRequestRejected"));
    } catch (error) {
      console.error(error);
      flash(error?.response?.data?.message || t("adminDashboard.actionFailed"), "error");
    }
  };

  const handleRecipeRequest = async (id, action) => {
    try {
      if (action === "approve") await approveRecipeRequestAdmin(id);
      else await rejectRecipeRequestAdmin(id);

      setRecipeRequests((prev) =>
        prev.map((r) => (r.id === id ? { ...r, status: action === "approve" ? "approved" : "rejected" } : r))
      );
      flash(action === "approve" ? t("adminDashboard.recipeApproved") : t("adminDashboard.recipeRejected"));
    } catch (error) {
      console.error(error);
      flash(t("adminDashboard.actionFailed"), "error");
    }
  };

  // Admin editing a submission in place before approving it - lets typos,
  // a broken image link, or a missing video get fixed without bouncing the
  // request back to the user.
  const [editingRequestId, setEditingRequestId] = useState(null);
  const [editForm, setEditForm] = useState({});

  const startEditingRequest = (request) => {
    setEditingRequestId(request.id);
    setEditForm({
      name: request.name || "",
      description: request.description || "",
      category: request.category || "",
      ingredients: request.ingredients || "",
      instructions: request.instructions || "",
      image: request.image || "",
      youtube_url: request.youtube_url || "",
    });
  };

  const cancelEditingRequest = () => {
    setEditingRequestId(null);
    setEditForm({});
  };

  const saveEditingRequest = async (id) => {
    try {
      const res = await updateRecipeRequestAdmin(id, editForm);
      setRecipeRequests((prev) => prev.map((r) => (r.id === id ? { ...r, ...res.data } : r)));
      setEditingRequestId(null);
      flash(t("adminDashboard.recipeRequestUpdated"));
    } catch (error) {
      console.error(error);
      flash(error?.response?.data?.message || t("adminDashboard.requestUpdateError"), "error");
    }
  };

  const pendingOwnerCount = ownerRequests.filter((r) => r.status === "pending").length;
  const pendingRecipeCount = recipeRequests.filter((r) => r.status === "pending").length;

  const handleExpandRestaurant = async (restaurantId) => {
    if (expandedRestaurantId === restaurantId) {
      setExpandedRestaurantId(null);
      return;
    }

    try {
      const res = await getUnsettledOrdersForRestaurant(restaurantId);
      setUnsettledOrders(res?.data || []);
      setExpandedRestaurantId(restaurantId);
    } catch (error) {
      console.error(error);
      flash(t("adminDashboard.loadOrdersError"), "error");
    }
  };

  const handleSettle = async (restaurantId, restaurantName, amount) => {
    setSettling(restaurantId);
    try {
      await settleRestaurantOrders(restaurantId);
      setSettlements((prev) => prev.filter((s) => s.restaurant_id !== restaurantId));
      setExpandedRestaurantId(null);
      flash(t("adminDashboard.markedPaidOut", { amount: amount.toLocaleString(), name: restaurantName }));
    } catch (error) {
      console.error(error);
      flash(t("adminDashboard.settleError"), "error");
    } finally {
      setSettling(null);
    }
  };

  // Derived, display-only figures - computed from data already fetched above,
  // no extra API calls.
  const totalRevenue = useMemo(
    () => orders.reduce((sum, o) => sum + (Number(o.total_amount) || 0), 0),
    [orders]
  );

  const orderStatusCounts = useMemo(() => {
    const counts = {};
    orders.forEach((o) => { counts[o.status] = (counts[o.status] || 0) + 1; });
    return Object.entries(counts).sort((a, b) => b[1] - a[1]);
  }, [orders]);

  const maxStatusCount = orderStatusCounts.length ? orderStatusCounts[0][1] : 1;

  const userRoles = useMemo(() => ["all", ...new Set(users.map((u) => u.role))], [users]);
  const filteredUsers = users.filter(
    (u) =>
      (userRoleFilter === "all" || u.role === userRoleFilter) &&
      (userStatusFilter === "all" || u.status === userStatusFilter)
  );

  const orderStatuses = useMemo(() => ["all", ...new Set(orders.map((o) => o.status))], [orders]);
  const filteredOrders = orderStatusFilter === "all" ? orders : orders.filter((o) => o.status === orderStatusFilter);

  const layout = (content) => (
    <div className="d-flex">
      <AdminSidebar />
      <div className="flex-grow-1" style={{ marginLeft: "260px" }}>
        <TopNavbar />
        <div className="container-fluid p-4">{content}</div>
      </div>
    </div>
  );

  if (loading) {
    return layout(
      <div>
        <div className="skeleton skeleton-title" style={{ width: 220, marginBottom: 20 }} />
        <div className="stat-grid">
          {[0, 1, 2, 3, 4].map((i) => (
            <div className="skeleton" style={{ height: 92, borderRadius: "var(--radius-md)" }} key={i} />
          ))}
        </div>
      </div>
    );
  }

  return layout(
    <div className="fade-in">
      <h1 className="page-title">{t("adminDashboard.title")}</h1>

      {actionMessage && (
        <div
          className="mb-3 d-flex align-items-center gap-2 fade-in"
          style={{
            padding: "12px 16px", borderRadius: "var(--radius-sm)", fontSize: 14,
            background: actionMessage.type === "success" ? "var(--cassava-soft)" : "var(--danger-soft)",
            color: actionMessage.type === "success" ? "var(--cassava)" : "var(--danger)",
          }}
        >
          <i className={`bi ${actionMessage.type === "success" ? "bi-check-circle-fill" : "bi-exclamation-circle"}`} aria-hidden="true"></i>
          {actionMessage.text}
        </div>
      )}

      <div className="tab-nav">
        {TABS.map((tabKey) => (
          <button
            key={tabKey}
            className={`tab-nav__item ${tab === tabKey ? "active" : ""}`}
            onClick={() => setTab(tabKey)}
          >
            {t(TAB_LABEL_KEYS[tabKey])}
            {tabKey === "Owner Requests" && pendingOwnerCount > 0 && (
              <span className="tab-count">{pendingOwnerCount}</span>
            )}
            {tabKey === "Recipe Requests" && pendingRecipeCount > 0 && (
              <span className="tab-count">{pendingRecipeCount}</span>
            )}
            {tabKey === "Settlements" && settlements.length > 0 && (
              <span className="tab-count">{settlements.length}</span>
            )}
          </button>
        ))}
      </div>

      {/* OVERVIEW */}
      {tab === "Overview" && overview && (
        <div>
          <div className="stat-grid">
            <div className="stat-card" style={{ "--accent-color": "var(--pepper)" }}>
              <div className="stat-card__label">{t("adminDashboard.statUsers")}</div>
              <div className="stat-card__value">{overview.totalUsers}</div>
            </div>
            <div className="stat-card" style={{ "--accent-color": "var(--palmwine)" }}>
              <div className="stat-card__label">{t("adminDashboard.statRestaurants")}</div>
              <div className="stat-card__value">{restaurantCount ?? "—"}</div>
            </div>
            <div className="stat-card" style={{ "--accent-color": "var(--cassava)" }}>
              <div className="stat-card__label">{t("adminDashboard.statPaidOrders")}</div>
              <div className="stat-card__value">{orders.length}</div>
            </div>
            <div className="stat-card" style={{ "--accent-color": "var(--aubergine)" }}>
              <div className="stat-card__label">{t("adminDashboard.statRevenue")}</div>
              <div className="stat-card__value" style={{ fontSize: 21 }}>{totalRevenue.toLocaleString()} F</div>
            </div>
            <div className="stat-card" style={{ "--accent-color": "var(--pepper)" }}>
              <div className="stat-card__label">{t("adminDashboard.statPendingOwnerRequests")}</div>
              <div className="stat-card__value">{overview.pendingOwnerRequests}</div>
            </div>
          </div>

          {orderStatusCounts.length > 0 && (
            <div className="card-soft mb-4" style={{ maxWidth: 560 }}>
              <h5 className="mb-3" style={{ fontSize: 15 }}>{t("adminDashboard.ordersByStatus")}</h5>
              {orderStatusCounts.map(([status, count]) => (
                <div className="mini-bar-chart__row" key={status}>
                  <span className="mini-bar-chart__label">{t(`status.${status}`, status)}</span>
                  <div className="mini-bar-chart__track">
                    <div
                      className="mini-bar-chart__fill"
                      style={{
                        width: `${Math.max(6, (count / maxStatusCount) * 100)}%`,
                        background: ORDER_STATUS_COLORS[status] || "var(--muted)",
                      }}
                    />
                  </div>
                  <span className="mini-bar-chart__count">{count}</span>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* USERS */}
      {tab === "Users" && (
        <div className="card-soft">
          <div className="d-flex gap-2 flex-wrap mb-3">
            <select className="form-select form-select-sm" style={{ width: "auto" }} value={userRoleFilter} onChange={(e) => setUserRoleFilter(e.target.value)}>
              {userRoles.map((r) => <option key={r} value={r}>{r === "all" ? t("adminDashboard.allRoles") : r}</option>)}
            </select>
            <select className="form-select form-select-sm" style={{ width: "auto" }} value={userStatusFilter} onChange={(e) => setUserStatusFilter(e.target.value)}>
              <option value="all">{t("adminDashboard.allStatuses")}</option>
              <option value="active">{t("status.active")}</option>
              <option value="suspended">{t("status.suspended")}</option>
            </select>
            <span className="text-muted d-flex align-items-center" style={{ fontSize: 13 }}>
              {t("adminDashboard.usersCount", { filtered: filteredUsers.length, total: users.length })}
            </span>
          </div>

          <div className="table-responsive">
            <table className="table align-middle mb-0">
              <thead>
                <tr style={{ fontSize: 13, color: "var(--muted)" }}>
                  <th>{t("adminDashboard.colId")}</th><th>{t("forms.username")}</th><th>{t("forms.email")}</th><th>{t("adminDashboard.colRole")}</th><th>{t("adminDashboard.colStatus")}</th><th></th>
                </tr>
              </thead>
              <tbody>
                {filteredUsers.map((u) => (
                  <tr key={u.id}>
                    <td style={{ fontFamily: "var(--font-mono)" }}>{u.id}</td>
                    <td>{u.username}</td>
                    <td>{u.email}</td>
                    <td style={{ textTransform: "capitalize" }}>{t(`role.${u.role}`, u.role)}</td>
                    <td><PotStatus status={u.status} /></td>
                    <td>
                      {u.role !== "admin" && (
                        <button
                          className={`btn btn-sm ${u.status === "active" ? "btn-pepper" : "btn-cassava"}`}
                          onClick={() => handleToggleUserStatus(u)}
                        >
                          {u.status === "active" ? t("adminDashboard.suspend") : t("adminDashboard.reactivate")}
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
                {filteredUsers.length === 0 && (
                  <tr><td colSpan={6} className="text-muted text-center py-3">{t("adminDashboard.noUsersMatch")}</td></tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* OWNER REQUESTS */}
      {tab === "Owner Requests" && (
        <div className="row">
          {ownerRequests.length === 0 && <p className="text-muted">{t("adminDashboard.noOwnerRequests")}</p>}
          {ownerRequests.map((r) => (
            <div key={r.id} className="col-md-6 mb-3">
              <div className="card-soft card-hover">
                <div className="d-flex justify-content-between align-items-start mb-2">
                  <h5 className="mb-0">{r.restaurant_name}</h5>
                  <PotStatus status={r.status} />
                </div>
                <p className="mb-1">{t("adminDashboard.requestedBy", { username: r.username, email: r.email })}</p>
                <p className="mb-1 text-muted">{r.description}</p>
                <p className="mb-3">{t("adminDashboard.phoneColon", { phone: r.phone })}</p>

                {r.phone && (
                  <a
                    href={buildWhatsAppLink(
                      r.phone,
                      ownerRequestAdminMessage({ username: r.username, restaurantName: r.restaurant_name })
                    )}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn btn-outline-soft btn-sm mb-2 d-inline-flex align-items-center gap-2"
                    style={{ textDecoration: "none", borderColor: "var(--cassava)", color: "var(--cassava)" }}
                  >
                    <i className="bi bi-whatsapp" aria-hidden="true"></i>
                    {t("adminDashboard.discussWhatsapp")}
                  </a>
                )}

                {r.status === "pending" ? (
                  <>
                    <textarea
                      className="form-control mb-2"
                      placeholder={t("adminDashboard.reasonPlaceholder")}
                      rows={2}
                      value={ownerReasons[r.id] || ""}
                      onChange={(e) => setOwnerReasons((prev) => ({ ...prev, [r.id]: e.target.value }))}
                      style={{ fontSize: 13.5 }}
                    />
                    <div className="d-flex gap-2">
                      <button className="btn btn-cassava btn-ripple" onClick={() => handleOwnerRequest(r.id, "approve")}>
                        {t("adminDashboard.approve")}
                      </button>
                      <button className="btn btn-outline-soft" onClick={() => handleOwnerRequest(r.id, "reject")}>
                        {t("adminDashboard.reject")}
                      </button>
                    </div>
                  </>
                ) : (
                  r.admin_reason && (
                    <p className="mb-0" style={{ fontSize: 13.5, fontStyle: "italic", color: "var(--muted)" }}>
                      "{r.admin_reason}"
                    </p>
                  )
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* RECIPE REQUESTS */}
      {tab === "Recipe Requests" && (
        <div className="row">
          {recipeRequests.length === 0 && <p className="text-muted">{t("adminDashboard.noRecipeSubmissions")}</p>}
          {recipeRequests.map((r) => (
            <div key={r.id} className="col-md-6 mb-3">
              <div className="card-soft card-hover">
                {editingRequestId === r.id ? (
                  <>
                    <label className="form-label">{t("forms.name")}</label>
                    <input
                      className="form-control mb-2"
                      value={editForm.name}
                      onChange={(e) => setEditForm({ ...editForm, name: e.target.value })}
                    />

                    <label className="form-label">{t("adminDashboard.category")}</label>
                    <input
                      className="form-control mb-2"
                      value={editForm.category}
                      onChange={(e) => setEditForm({ ...editForm, category: e.target.value })}
                    />

                    <label className="form-label">{t("forms.description")}</label>
                    <textarea
                      className="form-control mb-2"
                      rows={2}
                      value={editForm.description}
                      onChange={(e) => setEditForm({ ...editForm, description: e.target.value })}
                    />

                    <label className="form-label">{t("addRecipe.ingredients")}</label>
                    <textarea
                      className="form-control mb-2"
                      rows={3}
                      value={editForm.ingredients}
                      onChange={(e) => setEditForm({ ...editForm, ingredients: e.target.value })}
                    />

                    <label className="form-label">{t("addRecipe.instructions")}</label>
                    <textarea
                      className="form-control mb-2"
                      rows={4}
                      value={editForm.instructions}
                      onChange={(e) => setEditForm({ ...editForm, instructions: e.target.value })}
                    />

                    <label className="form-label">{t("addRecipe.imageUrl")}</label>
                    <input
                      className="form-control mb-2"
                      value={editForm.image}
                      onChange={(e) => setEditForm({ ...editForm, image: e.target.value })}
                    />

                    <label className="form-label">{t("addRecipe.youtubeUrl")}</label>
                    <input
                      className="form-control mb-3"
                      placeholder="https://www.youtube.com/watch?v=..."
                      value={editForm.youtube_url}
                      onChange={(e) => setEditForm({ ...editForm, youtube_url: e.target.value })}
                    />

                    <div className="d-flex gap-2">
                      <button className="btn btn-pepper btn-ripple" onClick={() => saveEditingRequest(r.id)}>
                        {t("common.saveChanges")}
                      </button>
                      <button className="btn btn-outline-soft" onClick={cancelEditingRequest}>
                        {t("common.cancel")}
                      </button>
                    </div>
                  </>
                ) : (
                  <>
                    {r.image && (
                      <img
                        src={getImageUrl(r.image)}
                        alt={r.name}
                        style={{ height: 150, width: "100%", objectFit: "cover", borderRadius: "var(--radius-sm)" }}
                        className="mb-2"
                        onError={(e) => { e.target.style.display = "none"; }}
                      />
                    )}

                    <div className="d-flex justify-content-between align-items-start mb-1">
                      <h5 className="mb-0">{r.name}</h5>
                      <PotStatus status={r.status} />
                    </div>

                    <p className="mb-1">{t("adminDashboard.submittedBy", { username: r.username, email: r.email })}</p>
                    <p className="mb-1"><b>{t("adminDashboard.categoryColon")}</b> {r.category}</p>
                    <p className="mb-2 text-muted">{r.description}</p>

                    {r.youtube_url && (
                      <p className="mb-2" style={{ fontSize: 13.5 }}>
                        <i className="bi bi-youtube me-1" style={{ color: "#FF0000" }}></i>
                        <a href={r.youtube_url} target="_blank" rel="noreferrer">{t("adminDashboard.watchVideo")}</a>
                      </p>
                    )}

                    <details className="mb-3">
                      <summary style={{ cursor: "pointer", fontWeight: 600, fontSize: 14 }}>
                        {t("adminDashboard.ingredientsInstructions")}
                      </summary>
                      <p className="mt-2 mb-1"><b>{t("adminDashboard.ingredientsColon")}</b> {r.ingredients}</p>
                      <p className="mb-0"><b>{t("adminDashboard.instructionsColon")}</b> {r.instructions}</p>
                    </details>

                    <div className="d-flex gap-2 flex-wrap">
                      {r.status === "pending" && (
                        <>
                          <button className="btn btn-cassava btn-ripple" onClick={() => handleRecipeRequest(r.id, "approve")}>
                            {t("adminDashboard.approvePublish")}
                          </button>
                          <button className="btn btn-outline-soft" onClick={() => handleRecipeRequest(r.id, "reject")}>
                            {t("adminDashboard.reject")}
                          </button>
                        </>
                      )}
                      <button className="btn btn-outline-soft" onClick={() => startEditingRequest(r)}>
                        <i className="bi bi-pencil me-1"></i>{t("common.edit")}
                      </button>
                    </div>
                  </>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* ORDERS */}
      {tab === "Orders" && (
        <div className="card-soft">
          <div className="d-flex gap-2 flex-wrap mb-3">
            <select className="form-select form-select-sm" style={{ width: "auto" }} value={orderStatusFilter} onChange={(e) => setOrderStatusFilter(e.target.value)}>
              {orderStatuses.map((s) => <option key={s} value={s}>{s === "all" ? t("adminDashboard.allStatuses") : t(`status.${s}`, s)}</option>)}
            </select>
            <span className="text-muted d-flex align-items-center" style={{ fontSize: 13 }}>
              {t("adminDashboard.ordersCount", { filtered: filteredOrders.length, total: orders.length })}
            </span>
          </div>

          {filteredOrders.length === 0 ? (
            <p className="text-muted mb-0">{t("adminDashboard.noOrdersMatch")}</p>
          ) : (
            <div className="table-responsive">
              <table className="table align-middle mb-0">
                <thead>
                  <tr style={{ fontSize: 13, color: "var(--muted)" }}>
                    <th>{t("adminDashboard.colNumber")}</th>
                    <th>{t("adminDashboard.colRestaurant")}</th>
                    <th>{t("adminDashboard.colCustomer")}</th>
                    <th>{t("adminDashboard.colTotal")}</th>
                    <th>{t("adminDashboard.colStatus")}</th>
                    <th>{t("adminDashboard.colDate")}</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredOrders.map((order) => (
                    <tr key={order.id}>
                      <td style={{ fontFamily: "var(--font-mono)" }}>#{order.id}</td>
                      <td>{order.restaurant_name}</td>
                      <td>{order.customer_name}<br /><small className="text-muted">{order.customer_email}</small></td>
                      <td style={{ fontFamily: "var(--font-mono)" }}>{order.total_amount} FCFA</td>
                      <td><PotStatus status={order.status} /></td>
                      <td style={{ fontSize: 13, color: "var(--muted)" }}>
                        {new Date(order.created_at).toLocaleString()}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}
      {/* SETTLEMENTS */}
      {tab === "Settlements" && (
        <div>
          <p className="text-muted mb-3" style={{ fontSize: 13.5, maxWidth: 620 }}>
            {t("adminDashboard.settlementsInfo")}
          </p>

          {settlements.length === 0 ? (
            <div className="card-soft text-center" style={{ padding: 36 }}>
              <div className="icon-badge mx-auto" style={{ borderRadius: "50%", background: "var(--cassava-soft)", color: "var(--cassava)" }}>
                <i className="bi bi-check2-circle" aria-hidden="true"></i>
              </div>
              <h5 className="mt-2 mb-1">{t("adminDashboard.allCaughtUp")}</h5>
              <p className="text-muted mb-0">{t("adminDashboard.allSettledText")}</p>
            </div>
          ) : (
            <div className="row">
              {settlements.map((s) => (
                <div key={s.restaurant_id} className="col-md-6 mb-3">
                  <div className="card-soft">
                    <div className="d-flex justify-content-between align-items-start mb-2">
                      <div>
                        <h5 className="mb-0">{s.restaurant_name}</h5>
                        <p className="text-muted mb-0" style={{ fontSize: 13 }}>
                          {s.owner_name} · {s.owner_phone || s.owner_email}
                        </p>
                      </div>
                      <strong style={{ fontFamily: "var(--font-mono)", fontSize: 18, color: "var(--pepper-dark)" }}>
                        {Number(s.unsettled_total).toLocaleString()} FCFA
                      </strong>
                    </div>

                    <p className="text-muted mb-3" style={{ fontSize: 13 }}>
                      {t("adminDashboard.unpaidOrderCount", { count: s.unsettled_order_count })}
                    </p>

                    <div className="d-flex gap-2">
                      <button
                        className="btn btn-outline-soft btn-sm"
                        onClick={() => handleExpandRestaurant(s.restaurant_id)}
                      >
                        {expandedRestaurantId === s.restaurant_id ? t("adminDashboard.hideOrders") : t("adminDashboard.viewOrders")}
                      </button>
                      <button
                        className="btn btn-cassava btn-ripple btn-sm"
                        disabled={settling === s.restaurant_id}
                        onClick={() => handleSettle(s.restaurant_id, s.restaurant_name, Number(s.unsettled_total))}
                      >
                        {settling === s.restaurant_id ? t("adminDashboard.markingPaid") : t("adminDashboard.markPaidOut")}
                      </button>
                    </div>

                    {expandedRestaurantId === s.restaurant_id && (
                      <div className="mt-3 pt-3" style={{ borderTop: "1px solid var(--line)" }}>
                        {unsettledOrders.map((o) => (
                          <div key={o.id} className="d-flex justify-content-between py-1" style={{ fontSize: 13 }}>
                            <span>#{o.id} · {o.customer_name}</span>
                            <span style={{ fontFamily: "var(--font-mono)" }}>{Number(o.total_amount).toLocaleString()} FCFA</span>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
