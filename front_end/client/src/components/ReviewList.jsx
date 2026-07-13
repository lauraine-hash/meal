import { useTranslation } from "react-i18next";

export default function ReviewList({ reviews }) {
  const { t } = useTranslation();
  return (
    <div>
      {reviews.length === 0 ? (
        <p className="text-muted">{t("reviews.empty")}</p>
      ) : (
        <div className="d-flex flex-column gap-2">
          {reviews.map((r) => (
            <div key={r.id} className="card-soft">
              <div className="d-flex justify-content-between align-items-start mb-2">
                <div className="d-flex align-items-center gap-2">
                  <div
                    style={{
                      width: 32, height: 32, borderRadius: "50%", background: "var(--pepper-soft)",
                      color: "var(--pepper-dark)", display: "flex", alignItems: "center", justifyContent: "center",
                      fontFamily: "var(--font-display)", fontWeight: 700, fontSize: 13, flexShrink: 0,
                    }}
                  >
                    {r.username?.charAt(0)?.toUpperCase() || "U"}
                  </div>
                  <div>
                    <div style={{ fontWeight: 600, fontSize: 14 }}>{r.username}</div>
                    <div style={{ color: "var(--palmwine-dark)", fontSize: 13 }}>
                      {Array.from({ length: 5 }).map((_, i) => (
                        <i
                          key={i}
                          className={i < r.rating ? "bi bi-star-fill" : "bi bi-star"}
                          style={{ color: i < r.rating ? "var(--palmwine-dark)" : "var(--line)", fontSize: 12 }}
                          aria-hidden="true"
                        ></i>
                      ))}
                    </div>
                  </div>
                </div>
                <small className="text-muted">{new Date(r.created_at).toLocaleDateString()}</small>
              </div>

              <p className="mb-0" style={{ fontSize: 14 }}>{r.comment}</p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
