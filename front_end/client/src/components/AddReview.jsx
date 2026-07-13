import { useState } from "react";
import { createReview } from "../services/api";

export default function AddReview({ restaurantId, onReviewAdded }) {
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [message, setMessage] = useState(null);

  const isLoggedIn = !!localStorage.getItem("token");

  const submit = async () => {
    setMessage(null);
    setSubmitting(true);

    try {
      await createReview({
        restaurant_id: restaurantId,
        rating: Number(rating),
        comment,
      });

      setComment("");
      setRating(5);
      onReviewAdded();
      setMessage({ type: "success", text: "Thanks for your review!" });
    } catch (error) {
      // The backend only allows reviews from people who have a
      // completed order at this restaurant (403 when not eligible)
      const text =
        error?.response?.status === 403
          ? "You can only review a restaurant after a completed order there."
          : error?.response?.data?.message || "Failed to submit review.";

      setMessage({ type: "error", text });
    } finally {
      setSubmitting(false);
    }
  };

  if (!isLoggedIn) {
    return (
      <p className="text-muted mb-0" style={{ fontSize: 14 }}>
        Log in and order from this restaurant to leave a review.
      </p>
    );
  }

  return (
    <div>
      <h4 style={{ fontSize: 16, marginBottom: 12 }}>Add a review</h4>

      <div className="d-flex align-items-center gap-2 mb-3">
        <label style={{ fontSize: 14, fontWeight: 600, marginRight: 4 }}>Rating</label>
        {[1, 2, 3, 4, 5].map((n) => (
          <button
            key={n}
            type="button"
            onClick={() => setRating(n)}
            aria-label={`${n} star${n === 1 ? "" : "s"}`}
            style={{ background: "none", border: "none", padding: 2, fontSize: 20, lineHeight: 1, cursor: "pointer" }}
          >
            <i
              className={n <= rating ? "bi bi-star-fill" : "bi bi-star"}
              style={{ color: n <= rating ? "var(--palmwine-dark)" : "var(--line)" }}
              aria-hidden="true"
            ></i>
          </button>
        ))}
      </div>

      <textarea
        className="form-control mb-3"
        value={comment}
        onChange={(e) => setComment(e.target.value)}
        placeholder="Share how your order went..."
        rows={3}
      />

      <button className="btn btn-pepper btn-ripple" disabled={submitting || !comment.trim()} onClick={submit}>
        {submitting ? "Submitting..." : "Submit review"}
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
    </div>
  );
}
