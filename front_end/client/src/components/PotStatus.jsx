import { useTranslation } from "react-i18next";

// Maps every status string used across orders / owner requests / recipe
// requests to one consistent visual language:
//   - "cooking" (palm-wine, steam) = actively in progress
//   - "urgent"  (pepper, steam)    = needs attention now (pending)
//   - "done"    (cassava)          = resolved positively
//   - "off"     (muted)            = resolved negatively / inactive
const STATUS_MAP = {
  pending:    { tone: "urgent",  steam: true },
  accepted:   { tone: "cooking", steam: true },
  preparing:  { tone: "cooking", steam: true },
  delivering: { tone: "cooking", steam: true },
  completed:  { tone: "done",    steam: false },
  approved:   { tone: "done",    steam: false },
  rejected:   { tone: "off",     steam: false },
  cancelled:  { tone: "off",     steam: false },
  suspended:  { tone: "off",     steam: false },
  active:     { tone: "done",    steam: false },
};

export default function PotStatus({ status }) {
  const { t } = useTranslation();
  const config = STATUS_MAP[status] || { tone: "off", steam: false };

  return (
    <span className={`pot-status pot-status--${config.tone}`}>
      {config.steam && <span className="pot-status__steam" />}
      {t(`status.${status}`, status)}
    </span>
  );
}
