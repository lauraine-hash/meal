import { useEffect, useState } from "react";
import { MapContainer, TileLayer, Marker, useMapEvents } from "react-leaflet";
import L from "leaflet";
import { useTranslation } from "react-i18next";
import OwnerSidebar from "../components/OwnerSidebar";
import TopNavbar from "../components/TopNavbar";
import {
  getMyRestaurants,
  createRestaurant,
  updateRestaurant,
  getGalleryImages,
  addGalleryImage,
  deleteGalleryImage,
  getImageUrl,
} from "../services/api";

delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png",
  iconUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png",
  shadowUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png",
});

// Yaounde, Cameroon - reasonable default center for the pin-picker map
// when the restaurant doesn't have coordinates set yet
const DEFAULT_MAP_CENTER = { lat: 3.848, lng: 11.5021 };

const emptyForm = { name: "", description: "", address: "", phone: "" };

// Lets the owner click anywhere on the map to drop/move the pin
function LocationPicker({ position, onPick }) {
  useMapEvents({
    click(e) {
      onPick({ lat: e.latlng.lat, lng: e.latlng.lng });
    },
  });

  return position ? <Marker position={[position.lat, position.lng]} /> : null;
}

export default function ManageRestaurant() {
  const { t } = useTranslation();
  const [restaurant, setRestaurant] = useState(null);
  const [form, setForm] = useState(emptyForm);
  const [coords, setCoords] = useState(null); // { lat, lng } or null until set
  const [mainImageFile, setMainImageFile] = useState(null);
  const [gallery, setGallery] = useState([]);
  const [galleryFile, setGalleryFile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState(null);

  useEffect(() => {
    const load = async () => {
      try {
        const res = await getMyRestaurants();
        const mine = res?.data || [];

        if (mine.length > 0) {
          const r = mine[0];
          setRestaurant(r);
          setForm({
            name: r.name || "",
            description: r.description || "",
            address: r.address || "",
            phone: r.phone || "",
          });

          if (r.latitude && r.longitude) {
            setCoords({ lat: Number(r.latitude), lng: Number(r.longitude) });
          }

          const imgRes = await getGalleryImages(r.id);
          setGallery(imgRes?.data || []);
        }
      } catch (error) {
        console.error(error);
      } finally {
        setLoading(false);
      }
    };

    load();
  }, []);

  const handleChange = (e) => {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    setMessage(null);

    try {
      const fd = new FormData();
      Object.entries(form).forEach(([key, value]) => fd.append(key, value));
      if (coords) {
        fd.append("latitude", coords.lat);
        fd.append("longitude", coords.lng);
      }
      if (mainImageFile) fd.append("image", mainImageFile);

      if (restaurant) {
        await updateRestaurant(restaurant.id, fd);
        setMessage({ type: "success", text: t("manageRestaurant.updated") });
      } else {
        const res = await createRestaurant(fd);
        setRestaurant({ id: res?.data?.id, ...form, latitude: coords?.lat, longitude: coords?.lng });
        setMessage({ type: "success", text: t("manageRestaurant.created") });
      }
    } catch (error) {
      console.error(error);
      setMessage({
        type: "error",
        text: error?.response?.data?.message || t("manageRestaurant.saveError"),
      });
    } finally {
      setSaving(false);
    }
  };

  const handleAddGalleryImage = async () => {
    if (!galleryFile || !restaurant) return;

    try {
      const fd = new FormData();
      fd.append("image", galleryFile);
      const res = await addGalleryImage(restaurant.id, fd);
      setGallery((prev) => [{ id: res?.data?.id, image: res?.data?.image }, ...prev]);
      setGalleryFile(null);
    } catch (error) {
      console.error(error);
    }
  };

  const handleDeleteGalleryImage = async (imageId) => {
    try {
      await deleteGalleryImage(imageId);
      setGallery((prev) => prev.filter((img) => img.id !== imageId));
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
      <div style={{ maxWidth: 700 }}>
        <div className="skeleton skeleton-title" style={{ width: 260, marginBottom: 20 }} />
        <div className="skeleton" style={{ height: 400, borderRadius: "var(--radius-md)" }} />
      </div>
    );
  }

  return layout(
    <div style={{ maxWidth: 700 }} className="fade-in">
      <span className="eyebrow mb-2 d-block">{t("manageRestaurant.eyebrow")}</span>
      <h1 className="page-title mb-4">{restaurant ? t("manageRestaurant.editTitle") : t("manageRestaurant.createTitle")}</h1>

      <form onSubmit={handleSave} className="card-soft">
        <label className="form-label">{t("forms.name")}</label>
        <input
          className="form-control mb-3"
          name="name"
          value={form.name}
          onChange={handleChange}
          required
        />

        <label className="form-label">{t("forms.description")}</label>
        <textarea
          className="form-control mb-3"
          name="description"
          rows={2}
          value={form.description}
          onChange={handleChange}
        />

        <label className="form-label">{t("manageRestaurant.address")}</label>
        <input
          className="form-control mb-3"
          name="address"
          value={form.address}
          onChange={handleChange}
        />

        <label className="form-label">{t("forms.phone")}</label>
        <input
          className="form-control mb-3"
          name="phone"
          value={form.phone}
          onChange={handleChange}
        />

        <div className="mb-3">
          <div className="d-flex justify-content-between align-items-center mb-2">
            <label className="form-label mb-0">{t("manageRestaurant.location")}</label>
            <button
              type="button"
              className="btn btn-outline-soft btn-sm"
              onClick={() => {
                if (!navigator.geolocation) return;
                navigator.geolocation.getCurrentPosition(
                  (position) => setCoords({ lat: position.coords.latitude, lng: position.coords.longitude }),
                  (error) => console.error("Location error:", error)
                );
              }}
            >
              <i className="bi bi-geo-alt me-1" aria-hidden="true"></i>{t("cart.useCurrentLocation")}
            </button>
          </div>
          <p className="text-muted mb-2" style={{ fontSize: 12.5 }}>
            {t("manageRestaurant.locationHint")}
          </p>

          <div style={{ borderRadius: "var(--radius-sm)", overflow: "hidden", border: "1px solid var(--line)" }}>
            <MapContainer
              center={[coords?.lat ?? DEFAULT_MAP_CENTER.lat, coords?.lng ?? DEFAULT_MAP_CENTER.lng]}
              zoom={coords ? 14 : 12}
              style={{ height: "280px", width: "100%" }}
            >
              <TileLayer
                attribution='&copy; OpenStreetMap contributors'
                url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
              />
              <LocationPicker position={coords} onPick={setCoords} />
            </MapContainer>
          </div>

          {coords && (
            <p className="text-muted mt-2 mb-0" style={{ fontSize: 12, fontFamily: "var(--font-mono)" }}>
              <i className="bi bi-pin-map me-1" aria-hidden="true"></i>
              {coords.lat.toFixed(6)}, {coords.lng.toFixed(6)}
            </p>
          )}
        </div>

        <label className="form-label">{t("manageRestaurant.mainPhoto")}</label>
        <input
          type="file"
          accept="image/*"
          className="form-control mb-2"
          onChange={(e) => setMainImageFile(e.target.files[0])}
        />
        {restaurant?.image && !mainImageFile && (
          <img
            src={getImageUrl(restaurant.image)}
            alt={t("manageRestaurant.currentRestaurantAlt")}
            className="mb-3"
            style={{ width: 150, height: 110, objectFit: "cover", borderRadius: "var(--radius-sm)" }}
          />
        )}

        <button className="btn btn-pepper btn-ripple mt-2" disabled={saving}>
          {saving ? t("common.saving") : restaurant ? t("common.saveChanges") : t("manageRestaurant.createButton")}
        </button>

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

      {restaurant && (
        <div className="mt-4 card-soft">
          <h3 className="mb-3" style={{ fontSize: 17 }}>{t("manageRestaurant.gallery")}</h3>

          <div className="d-flex gap-2 mb-3">
            <input
              type="file"
              accept="image/*"
              className="form-control"
              onChange={(e) => setGalleryFile(e.target.files[0])}
            />
            <button className="btn btn-outline-soft flex-shrink-0" onClick={handleAddGalleryImage} disabled={!galleryFile}>
              {t("manageRestaurant.addPhoto")}
            </button>
          </div>

          {gallery.length === 0 ? (
            <p className="text-muted mb-0" style={{ fontSize: 13.5 }}>{t("manageRestaurant.noGallery")}</p>
          ) : (
            <div className="d-flex flex-wrap gap-3">
              {gallery.map((img) => (
                <div key={img.id} className="gallery-thumb">
                  <img
                    src={getImageUrl(img.image)}
                    alt=""
                    style={{ width: 120, height: 120, objectFit: "cover", borderRadius: "var(--radius-sm)" }}
                  />
                  <button
                    className="gallery-thumb__remove"
                    onClick={() => handleDeleteGalleryImage(img.id)}
                    aria-label={t("manageRestaurant.deletePhoto")}
                    title={t("common.delete")}
                  >
                    <i className="bi bi-trash3" aria-hidden="true"></i>
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
