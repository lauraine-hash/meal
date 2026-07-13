import { useEffect, useState, useCallback, useMemo } from "react";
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

const ORDER_STATUS_COLORS = {
  pending: "var(--pepper-dark)",
  accepted: "var(--palmwine-dark)",
  preparing: "var(--palmwine-dark)",
  delivering: "var(--palmwine-dark)",
  completed: "var(--cassava)",
  cancelled: "var(--muted)",
};

export default function AdminDashboard() {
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
      flash(`${user.username} is now ${newStatus}.`);
    } catch (error) {
      console.error(error);
      flash("Failed to update user.", "error");
    }
  };

  const [ownerReasons, setOwnerReasons] = useState({});

  const handleOwnerRequest = async (id, action) => {
    const reason = (ownerReasons[id] || "").trim();

    if (!reason) {
      flash("Please write a reason before approving or rejecting.", "error");
      return;
    }

    try {
      if (action === "approve") await approveOwnerRequestAdmin(id, reason);
      else await rejectOwnerRequestAdmin(id, reason);

      setOwnerRequests((prev) =>
        prev.map((r) => (r.id === id ? { ...r, status: action === "approve" ? "approved" : "rejected", admin_reason: reason } : r))
      );
      flash(`Owner request ${action === "approve" ? "approved" : "rejected"}. Email sent.`);
    } catch (error) {
      console.error(error);
      flash(error?.response?.data?.message || "Action failed.", "error");
    }
  };

  const handleRecipeRequest = async (id, action) => {
    try {
      if (action === "approve") await approveRecipeRequestAdmin(id);
      else await rejectRecipeRequestAdmin(id);

      setRecipeRequests((prev) =>
        prev.map((r) => (r.id === id ? { ...r, status: action === "approve" ? "approved" : "rejected" } : r))
      );
      flash(`Recipe ${action === "approve" ? "approved and published" : "rejected"}. Email sent.`);
    } catch (error) {
      console.error(error);
      flash("Action failed.", "error");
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
      flash("Recipe request updated.");
    } catch (error) {
      console.error(error);
      flash(error?.response?.data?.message || "Failed to update request.", "error");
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
      flash("Failed to load orders for this restaurant.", "error");
    }
  };

  const handleSettle = async (restaurantId, restaurantName, amount) => {
    setSettling(restaurantId);
    try {
      await settleRestaurantOrders(restaurantId);
      setSettlements((prev) => prev.filter((s) => s.restaurant_id !== restaurantId));
      setExpandedRestaurantId(null);
      flash(`Marked ${amount.toLocaleString()} FCFA as paid out to ${restaurantName}.`);
    } catch (error) {
      console.error(error);
      flash("Failed to mark orders as settled.", "error");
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
      <h1 className="page-title">Admin Dashboard</h1>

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
        {TABS.map((t) => (
          <button
            key={t}
            className={`tab-nav__item ${tab === t ? "active" : ""}`}
            onClick={() => setTab(t)}
          >
            {t}
            {t === "Owner Requests" && pendingOwnerCount > 0 && (
              <span className="tab-count">{pendingOwnerCount}</span>
            )}
            {t === "Recipe Requests" && pendingRecipeCount > 0 && (
              <span className="tab-count">{pendingRecipeCount}</span>
            )}
            {t === "Settlements" && settlements.length > 0 && (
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
              <div className="stat-card__label">Users</div>
              <div className="stat-card__value">{overview.totalUsers}</div>
            </div>
            <div className="stat-card" style={{ "--accent-color": "var(--palmwine)" }}>
              <div className="stat-card__label">Restaurants</div>
              <div className="stat-card__value">{restaurantCount ?? "—"}</div>
            </div>
            <div className="stat-card" style={{ "--accent-color": "var(--cassava)" }}>
              <div className="stat-card__label">Paid Orders</div>
              <div className="stat-card__value">{orders.length}</div>
            </div>
            <div className="stat-card" style={{ "--accent-color": "var(--aubergine)" }}>
              <div className="stat-card__label">Revenue</div>
              <div className="stat-card__value" style={{ fontSize: 21 }}>{totalRevenue.toLocaleString()} F</div>
            </div>
            <div className="stat-card" style={{ "--accent-color": "var(--pepper)" }}>
              <div className="stat-card__label">Pending Owner Requests</div>
              <div className="stat-card__value">{overview.pendingOwnerRequests}</div>
            </div>
          </div>

          {orderStatusCounts.length > 0 && (
            <div className="card-soft mb-4" style={{ maxWidth: 560 }}>
              <h5 className="mb-3" style={{ fontSize: 15 }}>Orders by status</h5>
              {orderStatusCounts.map(([status, count]) => (
                <div className="mini-bar-chart__row" key={status}>
                  <span className="mini-bar-chart__label">{status}</span>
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
              {userRoles.map((r) => <option key={r} value={r}>{r === "all" ? "All roles" : r}</option>)}
            </select>
            <select className="form-select form-select-sm" style={{ width: "auto" }} value={userStatusFilter} onChange={(e) => setUserStatusFilter(e.target.value)}>
              <option value="all">All statuses</option>
              <option value="active">Active</option>
              <option value="suspended">Suspended</option>
            </select>
            <span className="text-muted d-flex align-items-center" style={{ fontSize: 13 }}>
              {filteredUsers.length} of {users.length} users
            </span>
          </div>

          <div className="table-responsive">
            <table className="table align-middle mb-0">
              <thead>
                <tr style={{ fontSize: 13, color: "var(--muted)" }}>
                  <th>ID</th><th>Username</th><th>Email</th><th>Role</th><th>Status</th><th></th>
                </tr>
              </thead>
              <tbody>
                {filteredUsers.map((u) => (
                  <tr key={u.id}>
                    <td style={{ fontFamily: "var(--font-mono)" }}>{u.id}</td>
                    <td>{u.username}</td>
                    <td>{u.email}</td>
                    <td style={{ textTransform: "capitalize" }}>{u.role}</td>
                    <td><PotStatus status={u.status} /></td>
                    <td>
                      {u.role !== "admin" && (
                        <button
                          className={`btn btn-sm ${u.status === "active" ? "btn-pepper" : "btn-cassava"}`}
                          onClick={() => handleToggleUserStatus(u)}
                        >
                          {u.status === "active" ? "Suspend" : "Reactivate"}
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
                {filteredUsers.length === 0 && (
                  <tr><td colSpan={6} className="text-muted text-center py-3">No users match these filters.</td></tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* OWNER REQUESTS */}
      {tab === "Owner Requests" && (
        <div className="row">
          {ownerRequests.length === 0 && <p className="text-muted">No owner requests yet.</p>}
          {ownerRequests.map((r) => (
            <div key={r.id} className="col-md-6 mb-3">
              <div className="card-soft card-hover">
                <div className="d-flex justify-content-between align-items-start mb-2">
                  <h5 className="mb-0">{r.restaurant_name}</h5>
                  <PotStatus status={r.status} />
                </div>
                <p className="mb-1">Requested by <b>{r.username}</b> ({r.email})</p>
                <p className="mb-1 text-muted">{r.description}</p>
                <p className="mb-3">Phone: {r.phone}</p>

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
                    Discuss on WhatsApp before deciding
                  </a>
                )}

                {r.status === "pending" ? (
                  <>
                    <textarea
                      className="form-control mb-2"
                      placeholder="Reason for your decision (required, sent to the requester)"
                      rows={2}
                      value={ownerReasons[r.id] || ""}
                      onChange={(e) => setOwnerReasons((prev) => ({ ...prev, [r.id]: e.target.value }))}
                      style={{ fontSize: 13.5 }}
                    />
                    <div className="d-flex gap-2">
                      <button className="btn btn-cassava btn-ripple" onClick={() => handleOwnerRequest(r.id, "approve")}>
                        Approve
                      </button>
                      <button className="btn btn-outline-soft" onClick={() => handleOwnerRequest(r.id, "reject")}>
                        Reject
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
          {recipeRequests.length === 0 && <p className="text-muted">No recipe submissions yet.</p>}
          {recipeRequests.map((r) => (
            <div key={r.id} className="col-md-6 mb-3">
              <div className="card-soft card-hover">
                {editingRequestId === r.id ? (
                  <>
                    <label className="form-label">Name</label>
                    <input
                      className="form-control mb-2"
                      value={editForm.name}
                      onChange={(e) => setEditForm({ ...editForm, name: e.target.value })}
                    />

                    <label className="form-label">Category</label>
                    <input
                      className="form-control mb-2"
                      value={editForm.category}
                      onChange={(e) => setEditForm({ ...editForm, category: e.target.value })}
                    />

                    <label className="form-label">Description</label>
                    <textarea
                      className="form-control mb-2"
                      rows={2}
                      value={editForm.description}
                      onChange={(e) => setEditForm({ ...editForm, description: e.target.value })}
                    />

                    <label className="form-label">Ingredients</label>
                    <textarea
                      className="form-control mb-2"
                      rows={3}
                      value={editForm.ingredients}
                      onChange={(e) => setEditForm({ ...editForm, ingredients: e.target.value })}
                    />

                    <label className="form-label">Instructions</label>
                    <textarea
                      className="form-control mb-2"
                      rows={4}
                      value={editForm.instructions}
                      onChange={(e) => setEditForm({ ...editForm, instructions: e.target.value })}
                    />

                    <label className="form-label">Image URL</label>
                    <input
                      className="form-control mb-2"
                      value={editForm.image}
                      onChange={(e) => setEditForm({ ...editForm, image: e.target.value })}
                    />

                    <label className="form-label">YouTube URL</label>
                    <input
                      className="form-control mb-3"
                      placeholder="https://www.youtube.com/watch?v=..."
                      value={editForm.youtube_url}
                      onChange={(e) => setEditForm({ ...editForm, youtube_url: e.target.value })}
                    />

                    <div className="d-flex gap-2">
                      <button className="btn btn-pepper btn-ripple" onClick={() => saveEditingRequest(r.id)}>
                        Save changes
                      </button>
                      <button className="btn btn-outline-soft" onClick={cancelEditingRequest}>
                        Cancel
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

                    <p className="mb-1">Submitted by <b>{r.username}</b> ({r.email})</p>
                    <p className="mb-1"><b>Category:</b> {r.category}</p>
                    <p className="mb-2 text-muted">{r.description}</p>

                    {r.youtube_url && (
                      <p className="mb-2" style={{ fontSize: 13.5 }}>
                        <i className="bi bi-youtube me-1" style={{ color: "#FF0000" }}></i>
                        <a href={r.youtube_url} target="_blank" rel="noreferrer">Watch submitted video</a>
                      </p>
                    )}

                    <details className="mb-3">
                      <summary style={{ cursor: "pointer", fontWeight: 600, fontSize: 14 }}>
                        Ingredients & instructions
                      </summary>
                      <p className="mt-2 mb-1"><b>Ingredients:</b> {r.ingredients}</p>
                      <p className="mb-0"><b>Instructions:</b> {r.instructions}</p>
                    </details>

                    <div className="d-flex gap-2 flex-wrap">
                      {r.status === "pending" && (
                        <>
                          <button className="btn btn-cassava btn-ripple" onClick={() => handleRecipeRequest(r.id, "approve")}>
                            Approve & publish
                          </button>
                          <button className="btn btn-outline-soft" onClick={() => handleRecipeRequest(r.id, "reject")}>
                            Reject
                          </button>
                        </>
                      )}
                      <button className="btn btn-outline-soft" onClick={() => startEditingRequest(r)}>
                        <i className="bi bi-pencil me-1"></i>Edit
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
              {orderStatuses.map((s) => <option key={s} value={s}>{s === "all" ? "All statuses" : s}</option>)}
            </select>
            <span className="text-muted d-flex align-items-center" style={{ fontSize: 13 }}>
              {filteredOrders.length} of {orders.length} orders
            </span>
          </div>

          {filteredOrders.length === 0 ? (
            <p className="text-muted mb-0">No paid orders match this filter.</p>
          ) : (
            <div className="table-responsive">
              <table className="table align-middle mb-0">
                <thead>
                  <tr style={{ fontSize: 13, color: "var(--muted)" }}>
                    <th>#</th>
                    <th>Restaurant</th>
                    <th>Customer</th>
                    <th>Total</th>
                    <th>Status</th>
                    <th>Date</th>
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
            Money from paid orders currently sits in your CamPay balance, not the restaurant's.
            Pay each owner their share manually (Mobile Money, bank transfer, cash), then mark
            their orders as settled here so they drop off this list.
          </p>

          {settlements.length === 0 ? (
            <div className="card-soft text-center" style={{ padding: 36 }}>
              <div className="icon-badge mx-auto" style={{ borderRadius: "50%", background: "var(--cassava-soft)", color: "var(--cassava)" }}>
                <i className="bi bi-check2-circle" aria-hidden="true"></i>
              </div>
              <h5 className="mt-2 mb-1">All caught up</h5>
              <p className="text-muted mb-0">Every restaurant has been paid out for their orders so far.</p>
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
                      {s.unsettled_order_count} unpaid order{s.unsettled_order_count === 1 ? "" : "s"}
                    </p>

                    <div className="d-flex gap-2">
                      <button
                        className="btn btn-outline-soft btn-sm"
                        onClick={() => handleExpandRestaurant(s.restaurant_id)}
                      >
                        {expandedRestaurantId === s.restaurant_id ? "Hide orders" : "View orders"}
                      </button>
                      <button
                        className="btn btn-cassava btn-ripple btn-sm"
                        disabled={settling === s.restaurant_id}
                        onClick={() => handleSettle(s.restaurant_id, s.restaurant_name, Number(s.unsettled_total))}
                      >
                        {settling === s.restaurant_id ? "Marking paid..." : "Mark as paid out"}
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
