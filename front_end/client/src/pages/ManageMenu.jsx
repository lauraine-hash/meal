import { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import OwnerSidebar from "../components/OwnerSidebar";
import TopNavbar from "../components/TopNavbar";
import {
  getMyRestaurants,
  getMenus,
  createMenu,
  updateMenu,
  deleteMenu,
  getImageUrl,
} from "../services/api";

const emptyForm = { name: "", description: "", price: "" };

export default function ManageMenu() {
  const { t } = useTranslation();
  const [restaurant, setRestaurant] = useState(null);
  const [menus, setMenus] = useState([]);
  const [form, setForm] = useState(emptyForm);
  const [imageFile, setImageFile] = useState(null);
  const [editingId, setEditingId] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState(null);

  const loadMenus = async (restaurantId) => {
    const data = await getMenus(restaurantId);
    setMenus(Array.isArray(data) ? data : data?.data || []);
  };

  useEffect(() => {
    const load = async () => {
      try {
        const res = await getMyRestaurants();
        const mine = res?.data || [];

        if (mine.length === 0) {
          setLoading(false);
          return;
        }

        const r = mine[0];
        setRestaurant(r);
        await loadMenus(r.id);
      } catch (error) {
        console.error(error);
      } finally {
        setLoading(false);
      }
    };

    load();
  }, []);

  const resetForm = () => {
    setForm(emptyForm);
    setImageFile(null);
    setEditingId(null);
  };

  const handleChange = (e) => {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!restaurant) return;

    setSaving(true);
    setMessage(null);

    try {
      const fd = new FormData();
      fd.append("name", form.name);
      fd.append("description", form.description);
      fd.append("price", form.price);
      fd.append("restaurant_id", restaurant.id);
      if (imageFile) fd.append("image", imageFile);

      if (editingId) {
        await updateMenu(editingId, fd);
        setMessage({ type: "success", text: t("manageMenu.updated") });
      } else {
        await createMenu(fd);
        setMessage({ type: "success", text: t("manageMenu.added") });
      }

      await loadMenus(restaurant.id);
      resetForm();
    } catch (error) {
      console.error(error);
      setMessage({
        type: "error",
        text: error?.response?.data?.message || t("manageMenu.saveError"),
      });
    } finally {
      setSaving(false);
    }
  };

  const handleEdit = (menu) => {
    setEditingId(menu.id);
    setForm({
      name: menu.name || "",
      description: menu.description || "",
      price: menu.price || "",
    });
    setImageFile(null);
  };

  const handleDelete = async (id) => {
    try {
      await deleteMenu(id);
      setMenus((prev) => prev.filter((m) => m.id !== id));
    } catch (error) {
      console.error(error);
    }
  };

  const layout = (content) => (
    <div className="d-flex">
      <OwnerSidebar />
      <div className="flex-grow-1" style={{ marginLeft: "260px" }}>
        <TopNavbar />
        <div className="container-fluid p-4">{content}</div>
      </div>
    </div>
  );

  if (loading) {
    return layout(
      <div style={{ maxWidth: 900 }}>
        <div className="skeleton skeleton-title" style={{ width: 260, marginBottom: 20 }} />
        <div className="skeleton" style={{ height: 200, borderRadius: "var(--radius-md)" }} />
      </div>
    );
  }

  if (!restaurant) {
    return layout(
      <div className="card-soft text-center" style={{ padding: 40, maxWidth: 480 }}>
        <div className="icon-badge mx-auto" style={{ borderRadius: "50%", background: "var(--pepper-soft)", color: "var(--pepper-dark)" }}>
          <i className="bi bi-shop" aria-hidden="true"></i>
        </div>
        <h5 className="mt-2 mb-1">{t("manageMenu.noRestaurantTitle")}</h5>
        <p className="text-muted mb-0">{t("manageMenu.noRestaurantText")}</p>
      </div>
    );
  }

  return layout(
    <div style={{ maxWidth: 900 }} className="fade-in">
      <span className="eyebrow mb-2 d-block">{t("manageMenu.eyebrow")}</span>
      <h1 className="page-title mb-4">{restaurant.name}</h1>

      <form onSubmit={handleSubmit} className="card-soft mb-4">
        <h5 className="mb-3" style={{ fontSize: 16 }}>{editingId ? t("manageMenu.editItem") : t("manageMenu.newItem")}</h5>

        <div className="row g-3">
          <div className="col-md-4">
            <label className="form-label">{t("forms.name")}</label>
            <input
              className="form-control"
              name="name"
              placeholder={t("manageMenu.namePlaceholder")}
              value={form.name}
              onChange={handleChange}
              required
            />
          </div>

          <div className="col-md-4">
            <label className="form-label">{t("manageMenu.price")}</label>
            <input
              className="form-control"
              name="price"
              type="number"
              placeholder="2500"
              value={form.price}
              onChange={handleChange}
              required
            />
          </div>

          <div className="col-md-4">
            <label className="form-label">{t("manageMenu.photo")}</label>
            <input
              type="file"
              accept="image/*"
              className="form-control"
              onChange={(e) => setImageFile(e.target.files[0])}
            />
          </div>

          <div className="col-12">
            <label className="form-label">{t("forms.description")}</label>
            <textarea
              className="form-control"
              name="description"
              placeholder={t("manageMenu.descriptionPlaceholder")}
              rows={2}
              value={form.description}
              onChange={handleChange}
            />
          </div>
        </div>

        <div className="mt-3 d-flex gap-2">
          <button className="btn btn-pepper btn-ripple" disabled={saving}>
            {saving ? t("common.saving") : editingId ? t("common.saveChanges") : t("manageMenu.addItem")}
          </button>

          {editingId && (
            <button type="button" className="btn btn-outline-soft" onClick={resetForm}>
              {t("common.cancel")}
            </button>
          )}
        </div>

        {message && (
          <div
            className="mt-3 d-flex align-items-center gap-2"
            style={{
              padding: "10px 14px", borderRadius: "var(--radius-sm)", fontSize: 13.5,
              background: message.type === "success" ? "var(--cassava-soft)" : "var(--danger-soft)",
              color: message.type === "success" ? "var(--cassava)" : "var(--danger)",
            }}
          >
            <i className={`bi ${message.type === "success" ? "bi-check-circle-fill" : "bi-exclamation-circle"}`} aria-hidden="true"></i>
            {message.text}
          </div>
        )}
      </form>

      {menus.length === 0 ? (
        <p className="text-muted">{t("manageMenu.empty")}</p>
      ) : (
        <div className="row">
          {menus.map((menu) => (
            <div key={menu.id} className="col-md-4 mb-3">
              <div className="card-soft card-hover h-100" style={{ padding: 12 }}>
                {menu.image && (
                  <img
                    src={getImageUrl(menu.image)}
                    alt={menu.name}
                    style={{ width: "100%", height: 140, objectFit: "cover", borderRadius: "var(--radius-sm)" }}
                    onError={(e) => { e.target.style.display = "none"; }}
                  />
                )}
                <div className="pt-2">
                  <h5 className="mb-1" style={{ fontSize: 15.5 }}>{menu.name}</h5>
                  <p className="text-muted mb-1" style={{ fontSize: 13 }}>{menu.description}</p>
                  <b style={{ fontFamily: "var(--font-mono)", color: "var(--pepper-dark)" }}>{t("manageMenu.priceLabel", { price: menu.price })}</b>

                  <div className="d-flex justify-content-between align-items-center mt-3">
                    <button className="btn btn-outline-soft btn-sm" onClick={() => handleEdit(menu)}>
                      {t("common.edit")}
                    </button>
                    <button
                      className="site-navbar__icon-btn"
                      style={{ color: "var(--danger)" }}
                      onClick={() => handleDelete(menu.id)}
                      aria-label={t("manageMenu.deleteItem", { name: menu.name })}
                      title={t("common.delete")}
                    >
                      <i className="bi bi-trash3" aria-hidden="true"></i>
                    </button>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
