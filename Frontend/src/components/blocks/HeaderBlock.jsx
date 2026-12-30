import { ArrowUpRight, Layers } from 'lucide-react';

const text = (value, fallback = '') => typeof value === 'string' ? value : fallback;

export default function HeaderBlock({ data = {} }) {
  const nav = data.navigation || {};
  const email = typeof data.email === 'string' && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.email) ? `mailto:${data.email}` : null;
  const templateId = typeof data.templateId === 'string' ? data.templateId : 'hero-split';
  const navigationOnly = templateId === 'nav-dark' || templateId === 'nav-light';
  const name = text(data.name, 'Portfolio');
  const headline = text(data.headline, 'Thoughtful design for a changing world.');
  const location = text(data.location, 'Independent creative');

  return <>
    <nav className={`preview-banner header-template-${templateId}`} aria-label="Portfolio navigation">
      <div className="preview-brand"><span className="preview-mark"><Layers size={10} /></span>{name}</div>
      <div className="preview-nav">{nav.projects && <a href={`#${nav.projects}`}>Work</a>}{nav.about && <a href={`#${nav.about}`}>About</a>}{nav.contact && <a href={`#${nav.contact}`}>Contact</a>}{email && <a className="preview-contact" href={email}>Let’s talk</a>}</div>
    </nav>
    {!navigationOnly && <section className={`sample-hero header-template-${templateId}`} aria-label="Portfolio introduction">
      <div>
        <div className="sample-kicker">{location}</div>
        <h1>{headline}</h1>
        <p>I partner with ambitious teams to build thoughtful products and memorable brands.</p>
        <div className="sample-hero-actions">{nav.projects && <a className="sample-primary" href={`#${nav.projects}`}>Explore my work <ArrowUpRight size={11} /></a>}{nav.about && <a className="sample-secondary" href={`#${nav.about}`}>About me</a>}</div>
      </div>
      <div className="sample-portrait-wrap" aria-hidden="true"><div className="sample-portrait"><div className="portrait-hair" /><div className="portrait-head" /><div className="portrait-body" /></div></div>
    </section>}
  </>;
}
