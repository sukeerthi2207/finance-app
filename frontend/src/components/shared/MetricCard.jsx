import { motion } from "framer-motion";

export default function MetricCard({ label, value, detail, tone = "cyan", icon }) {
  return (
    <motion.article className={`metric-card ${tone}`} whileHover={{ y: -4, scale: 1.01 }}>
      {icon && <span className="metric-icon">{icon}</span>}
      <span className="label">{label}</span>
      <strong className="value">{value}</strong>
      {detail && <small className="detail">{detail}</small>}
    </motion.article>
  );
}
