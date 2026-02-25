function EmptyState({ title = "No data found", description = "Try changing filters or adding new records." }) {
  return (
    <div className="card empty-state">
      <h3>{title}</h3>
      <p>{description}</p>
    </div>
  );
}

export default EmptyState;
