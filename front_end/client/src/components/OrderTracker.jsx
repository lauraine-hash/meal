// Visual step-by-step tracker for an order's journey from "placed" to
// "delivered". Unlike PotStatus (a single compact badge used everywhere),
// this is the customer-facing detail view that actually shows progress -
// which step is done, which is active, and which are still ahead.
import { useTranslation } from "react-i18next";

const STEP_KEYS = ["pending", "accepted", "preparing", "delivering", "completed"];
const STEP_INDEX = STEP_KEYS.reduce((acc, key, i) => ({ ...acc, [key]: i }), {});

export default function OrderTracker({ status, deliveryConfirmedBy }) {
  const { t } = useTranslation();
  const steps = [
    { key: "pending", label: t("orderTracker.placed"), icon: "bi-receipt" },
    { key: "accepted", label: t("orderTracker.accepted"), icon: "bi-check2-circle" },
    { key: "preparing", label: t("orderTracker.preparing"), icon: "bi-egg-fried" },
    { key: "delivering", label: t("orderTracker.onTheWay"), icon: "bi-bicycle" },
    { key: "completed", label: t("orderTracker.delivered"), icon: "bi-box-seam" },
  ];
  if (status === "cancelled") {
    return (
      <div className="order-tracker order-tracker--cancelled">
        <i className="bi bi-x-circle-fill" aria-hidden="true"></i>
        <span>{t("orderTracker.cancelled")}</span>
      </div>
    );
  }

  const currentIndex = STEP_INDEX[status] ?? 0;

  return (
    <div className="order-tracker">
      {steps.map((step, i) => {
        const state =
          i < currentIndex ? "done" : i === currentIndex ? "active" : "upcoming";

        return (
          <div className={`order-tracker__step order-tracker__step--${state}`} key={step.key}>
            <div className="order-tracker__node">
              <i className={`bi ${state === "done" ? "bi-check-lg" : step.icon}`} aria-hidden="true"></i>
            </div>
            <span className="order-tracker__label">{step.label}</span>
            {i < steps.length - 1 && <div className="order-tracker__connector" />}
          </div>
        );
      })}

      {status === "completed" && (
        <div className="order-tracker__footnote">
          <i className="bi bi-patch-check-fill" aria-hidden="true"></i>
          {deliveryConfirmedBy === "customer"
            ? t("orderTracker.confirmedByCustomer")
            : t("orderTracker.markedDelivered")}
        </div>
      )}
    </div>
  );
}
