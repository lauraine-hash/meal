// Visual step-by-step tracker for an order's journey from "placed" to
// "delivered". Unlike PotStatus (a single compact badge used everywhere),
// this is the customer-facing detail view that actually shows progress -
// which step is done, which is active, and which are still ahead.
const STEPS = [
  { key: "pending", label: "Placed", icon: "bi-receipt" },
  { key: "accepted", label: "Accepted", icon: "bi-check2-circle" },
  { key: "preparing", label: "Preparing", icon: "bi-egg-fried" },
  { key: "delivering", label: "On the way", icon: "bi-bicycle" },
  { key: "completed", label: "Delivered", icon: "bi-box-seam" },
];

const STEP_INDEX = STEPS.reduce((acc, s, i) => ({ ...acc, [s.key]: i }), {});

export default function OrderTracker({ status, deliveryConfirmedBy }) {
  if (status === "cancelled") {
    return (
      <div className="order-tracker order-tracker--cancelled">
        <i className="bi bi-x-circle-fill" aria-hidden="true"></i>
        <span>This order was cancelled.</span>
      </div>
    );
  }

  const currentIndex = STEP_INDEX[status] ?? 0;

  return (
    <div className="order-tracker">
      {STEPS.map((step, i) => {
        const state =
          i < currentIndex ? "done" : i === currentIndex ? "active" : "upcoming";

        return (
          <div className={`order-tracker__step order-tracker__step--${state}`} key={step.key}>
            <div className="order-tracker__node">
              <i className={`bi ${state === "done" ? "bi-check-lg" : step.icon}`} aria-hidden="true"></i>
            </div>
            <span className="order-tracker__label">{step.label}</span>
            {i < STEPS.length - 1 && <div className="order-tracker__connector" />}
          </div>
        );
      })}

      {status === "completed" && (
        <div className="order-tracker__footnote">
          <i className="bi bi-patch-check-fill" aria-hidden="true"></i>
          {deliveryConfirmedBy === "customer"
            ? "You confirmed you received this order."
            : "Marked delivered by the restaurant."}
        </div>
      )}
    </div>
  );
}
