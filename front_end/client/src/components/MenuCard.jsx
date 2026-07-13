import { useState } from "react";
import { useTranslation } from "react-i18next";
import { getImageUrl, IMAGE_PLACEHOLDER } from "../services/api";

export default function MenuCard({ menu, onAddToOrder }) {
  const { t } = useTranslation();
  const [quantity, setQuantity] = useState(1);

  return (
    <div className="card-soft card-hover" style={{ padding: 12 }}>
      <img
        src={getImageUrl(menu.image)}
        alt={menu.name}
        style={{ width: "100%", height: 130, objectFit: "cover", borderRadius: "var(--radius-sm)" }}
        onError={(e) => { e.target.onerror = null; e.target.src = IMAGE_PLACEHOLDER; }}
      />

      <h5 className="mt-2 mb-1" style={{ fontSize: 15 }}>{menu.name}</h5>
      <p className="text-muted mb-1" style={{ fontSize: 13 }}>{menu.description}</p>
      <b style={{ fontFamily: "var(--font-mono)", color: "var(--pepper-dark)" }}>{menu.price} FCFA</b>

      {onAddToOrder && (
        <div className="d-flex align-items-center gap-2 mt-2">
          <input
            type="number"
            min="1"
            value={quantity}
            onChange={(e) => setQuantity(Math.max(1, Number(e.target.value)))}
            className="form-control form-control-sm"
            style={{ width: "64px" }}
            aria-label={t("cart.quantityFor", { name: menu.name })}
          />
          <button className="btn btn-pepper btn-ripple btn-sm flex-grow-1" onClick={() => onAddToOrder(menu, quantity)}>
            {t("restaurantDetail.addToCart")}
          </button>
        </div>
      )}
    </div>
  );
}
