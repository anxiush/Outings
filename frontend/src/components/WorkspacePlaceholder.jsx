function WorkspacePlaceholder({
  icon: Icon,
  eyebrow,
  title,
  accent,
  description,
}) {
  return (
    <section className="workspace-content-page">

      <header className="workspace-content-header">

        <p className="eyebrow">{eyebrow}</p>

        <h1>
          {title} <em>{accent}</em>
        </h1>

        <p>{description}</p>

      </header>

      <div className="workspace-content-placeholder">

        <div className="workspace-content-icon">
          <Icon size={38} strokeWidth={1.4} />
        </div>

        <h2>Something wonderful is coming.</h2>

        <p>
          We're preparing this part of your Outings
          experience.
        </p>

        <div className="workspace-map-status">
          <span />
          Under development
        </div>

      </div>

    </section>
  );
}

export default WorkspacePlaceholder;
