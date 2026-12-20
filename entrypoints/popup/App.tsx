
import './App.css';

function App() {
  const openDashboard = () => {
    browser.tabs.create({
      url: browser.runtime.getURL('/dashboard.html'),
    });
  };

  const features = [
    {
      number: '01',
      icon: '◷',
      title: 'Browsing intelligence',
      description: 'Understand your browsing patterns and time distribution.',
    },
    {
      number: '02',
      icon: '▤',
      title: 'Tab organization',
      description: 'Identify duplicate tabs and forgotten pages.',
    },
    {
      number: '03',
      icon: '◇',
      title: 'Extension insights',
      description: 'Get a clearer picture of your browser extensions.',
    },
  ];

  return (
    <main className="popup">
      <header className="topbar">
        <div className="brand">
          <div className="brand-icon">
            <span>◈</span>
          </div>

          <div className="brand-info">
            {/* <span className="brand-name">NEXUS</span> */}
            <span className="brand-caption">BROWSER ANALYTICS & INTELLIGENCE</span>
          </div>
        </div>

        {/* <div className="local-indicator">
          <span className="indicator-dot" />
          LOCAL
        </div> */}
      </header>

      <section className="hero">
        <div className="hero-label">
          <span className="hero-label-line" />
          YOUR DIGITAL WORKSPACE
        </div>

        <h1>
          Browse with
          <br />
          <span>clarity.</span>
        </h1>

        <p className="hero-description">
          Your browser holds more information than you think.
          Understand your habits, organize your workspace,
          and make every tab count.
        </p>

        <button className="dashboard-button" onClick={openDashboard}>
          <span>Explore your dashboard</span>
          <span className="button-arrow">↗</span>
        </button>

        <div className="hero-footnote">
          <span className="footnote-icon">✳</span>
          Your intelligence. Your device. Your control.
        </div>
      </section>

      <section className="features-section">
        <div className="section-heading">
          <span>CAPABILITIES</span>
          <span className="section-count">03</span>
        </div>

        <div className="feature-list">
          {features.map((feature) => (
            <div className="feature-item" key={feature.number}>
              <div className="feature-icon">{feature.icon}</div>

              <div className="feature-content">
                <h2>{feature.title}</h2>
                <p>{feature.description}</p>
              </div>

              <span className="feature-number">{feature.number}</span>
            </div>
          ))}
        </div>
      </section>

      <footer className="popup-footer">
        <div className="footer-brand">
          <span className="footer-dot" />
          BUILT FOR A BETTER BROWSING EXPERIENCE
        </div>
        {/* <span className="version">NEXUS / 01</span> */}
      </footer>
    </main>
  );
}

export default App;
