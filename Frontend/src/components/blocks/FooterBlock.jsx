import { ArrowUpRight, Layers } from 'lucide-react';

const safeText = (value, fallback = '') => typeof value === 'string' ? value : fallback;

function safeProfileUrl(value) {
  if (typeof value !== 'string') return null;
  try {
    const url = new URL(value);
    return url.protocol === 'https:' || url.protocol === 'http:' ? url.href : null;
  } catch {
    return null;
  }
}

export default function FooterBlock({ data = {} }) {
  const brand = safeText(data.brand, '').trim();
  const copyright = safeText(data.copyright, '').trim();
  const navigation = data.showNavigation !== false && data.navigation && typeof data.navigation === 'object' ? data.navigation : {};
  const destinations = [
    ['projects', 'Work'],
    ['about', 'About'],
    ['contact', 'Contact'],
  ].filter(([key]) => typeof navigation[key] === 'string' && navigation[key]);
  const links = Array.isArray(data.socialLinks) ? data.socialLinks : [];
  const profiles = links.map((link) => ({ label: safeText(link?.label).trim(), href: safeProfileUrl(link?.url) })).filter((link) => link.label && link.href);
  const templateId = typeof data.templateId === 'string' ? data.templateId : 'footer-default';

  return <footer className={`portfolio-footer footer-template-${templateId}`} aria-label="Portfolio footer">
    <div className="portfolio-footer-main">
      <span className="portfolio-footer-brand"><Layers size={15} aria-hidden="true" />{brand || 'Portfolio'}</span>
      {destinations.length > 0 && <nav aria-label="Footer navigation">{destinations.map(([key, label]) => <a key={key} href={`#${navigation[key]}`}>{label}</a>)}</nav>}
      {profiles.length > 0 && <nav aria-label="Social and profile links">{profiles.map((link) => <a key={`${link.label}-${link.href}`} href={link.href} target="_blank" rel="noopener noreferrer">{link.label}<ArrowUpRight size={12} aria-hidden="true" /></a>)}</nav>}
    </div>
    {copyright && <p className="portfolio-footer-copyright">© {new Date().getFullYear()} {brand ? `${brand}. ` : ''}{copyright}</p>}
  </footer>;
}
