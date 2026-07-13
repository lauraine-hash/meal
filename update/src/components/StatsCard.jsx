const ACCENTS = {
  pepper: "var(--pepper-dark)",
  cassava: "var(--cassava)",
  palmwine: "var(--palmwine-dark)",
  aubergine: "var(--aubergine)",
};

const StatsCard = ({ title, value, icon, accent = "pepper" }) => {
  return (
    <div className="col-md-3 mb-3">
      <div
        className="stat-card"
        style={{ "--accent-color": ACCENTS[accent] || ACCENTS.pepper }}
      >
        <div className="d-flex justify-content-between align-items-start">
          <div>
            <div className="stat-card__label">{title}</div>
            <div className="stat-card__value">{value}</div>
          </div>
          {icon && <i className={`bi ${icon}`} style={{ fontSize: "1.4rem", color: ACCENTS[accent] }} />}
        </div>
      </div>
    </div>
  );
};

export default StatsCard;
