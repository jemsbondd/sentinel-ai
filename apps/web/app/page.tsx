const metrics = [
  { name: "Sites", value: 3 },
  { name: "Assets", value: 24 },
  { name: "Open alerts", value: 2 },
];

const sites = [
  { name: "Headquarters", assets: 12, status: "Operational" },
  { name: "Branch office", assets: 8, status: "Needs attention" },
  { name: "Warehouse", assets: 4, status: "Operational" },
];

export default function Home() {
  return (
    <div className="shell">
      <a className="skip" href="#main">Skip to content</a>
      <aside className="rail">
        <p className="brand">Sentinel AI</p>
        <nav aria-label="Dashboard">
          <a href="#overview">Overview</a>
          <a href="#sites">Sites</a>
          <a href="#alerts">Alerts</a>
        </nav>
      </aside>
      <main id="main" tabIndex={-1}>
        <header id="overview">
          <h1>Infrastructure overview</h1>
          <p className="notice">Demo data. No live infrastructure is connected.</p>
        </header>
        <dl className="metrics" aria-label="Demo infrastructure metrics">
          {metrics.map(({ name, value }) => (
            <div className="panel metric" key={name}>
              <dt>{name}</dt>
              <dd>{value}</dd>
            </div>
          ))}
        </dl>
        <section className="panel" id="sites" aria-labelledby="sites-title">
          <h2 id="sites-title">Sites</h2>
          <ul className="sites">
            {sites.map(({ name, assets, status }) => (
              <li key={name}>
                <strong>{name}</strong>
                <span>{assets} assets</span>
                <span className="status" data-attention={status === "Needs attention"}>
                  {status}
                </span>
              </li>
            ))}
          </ul>
        </section>
        <section className="panel" id="alerts" aria-labelledby="alerts-title">
          <h2 id="alerts-title">Recent demo alerts</h2>
          <ul className="alerts">
            <li>Branch office · Gateway latency above threshold</li>
            <li>Branch office · Access switch missed heartbeat</li>
          </ul>
        </section>
      </main>
    </div>
  );
}
