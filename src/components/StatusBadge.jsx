function StatusBadge({ status }) {
  const normalized = String(status || "").toLowerCase().replace(/_/g, "-");
  return <span className={`status-badge status-${normalized}`}>{status || "N/A"}</span>;
}

export default StatusBadge;
