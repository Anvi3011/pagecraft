import { ArrowUpRight, Layers } from 'lucide-react';

const text = (value, fallback = '') =>
  typeof value === 'string' ? value : fallback;

export default function HeaderBlock({ data = {}, onUpdateField }) {
  const name = text(data.name, 'Portfolio');
  const headline = text(data.headline, 'Thoughtful design for a changing world.');
  const location = text(data.location, 'Independent creative');

  const editableStyle = {
    background: 'transparent',
    border: 'none',
    outline: 'none',
    color: 'inherit',
    font: 'inherit',
    width: '100%',
  };

  return (
    <>
      <nav className="preview-banner" aria-label="Portfolio navigation">
        <div className="preview-brand">
          <span className="preview-mark"><Layers size={10} /></span>
          <input
            aria-label="Portfolio name"
            value={name}
            onChange={(e) => onUpdateField?.('name', e.target.value)}
            style={editableStyle}
          />
        </div>

        <div className="preview-nav">
          <span>Work</span>
          <span>About</span>
          <span>Contact</span>
          <span className="preview-contact">Let’s talk</span>
        </div>
      </nav>

      <section className="sample-hero" aria-label="Portfolio introduction">
        <div>
          <div className="sample-kicker">
            <input
              aria-label="Location or role"
              value={location}
              onChange={(e) => onUpdateField?.('location', e.target.value)}
              style={editableStyle}
            />
          </div>

          <h1>
            <textarea
              aria-label="Portfolio headline"
              value={headline}
              onChange={(e) => onUpdateField?.('headline', e.target.value)}
              rows={2}
              style={{ ...editableStyle, resize: 'vertical' }}
            />
          </h1>

          <p>
            I partner with ambitious teams to build thoughtful products and memorable brands.
          </p>

          <div className="sample-hero-actions">
            <span className="sample-primary">
              Explore my work <ArrowUpRight size={11} />
            </span>
            <span className="sample-secondary">About me</span>
          </div>
        </div>

        <div className="sample-portrait-wrap" aria-hidden="true">
          <div className="sample-portrait">
            <div className="portrait-hair" />
            <div className="portrait-head" />
            <div className="portrait-body" />
          </div>
        </div>
      </section>
    </>
  );
}