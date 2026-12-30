import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, Download, Layers3 } from 'lucide-react';
import PortfolioRenderer from '../components/blocks/PortfolioRenderer';
import { getPublicPortfolio } from '../services/api';

export default function PublishedPortfolio() {
  const { slug } = useParams();
  const [portfolio, setPortfolio] = useState(null);
  const [state, setState] = useState('loading');
  const [width, setWidth] = useState(() => Math.min(window.innerWidth || 1120, 1120));

  useEffect(() => {
    let active = true;
    setPortfolio(null);
    setState('loading');
    getPublicPortfolio(slug).then(({ portfolio: result }) => {
      if (!active) return;
      if (!result) setState('missing');
      else { setPortfolio(result); setState('ready'); }
    }).catch(() => { if (active) setState('missing'); });
    return () => { active = false; };
  }, [slug]);

  useEffect(() => {
    const resize = () => setWidth(Math.min(window.innerWidth || 1120, 1120));
    window.addEventListener('resize', resize);
    return () => window.removeEventListener('resize', resize);
  }, []);

  if (state === 'loading') return <main className="published-state" role="status"><span className="loading-spinner" aria-hidden="true" />Loading portfolio…</main>;
  if (state !== 'ready') return <main className="published-state published-not-found"><div className="published-mark"><Layers3 size={21} /></div><p className="landing-kicker">PAGECRAFT PORTFOLIO</p><h1>This portfolio is unavailable.</h1><p>The link may be incorrect, or the owner may have unpublished this portfolio.</p><Link to="/" className="published-home-link"><ArrowLeft size={15} />Visit Pagecraft</Link></main>;

  return <div className="published-page"><header className="published-toolbar"><Link to="/" className="published-brand" aria-label="Pagecraft home"><span><Layers3 size={16} /></span>pagecraft</Link><div><span className="published-title">{portfolio.title}</span><button type="button" className="published-print-button" onClick={() => window.print()}><Download size={15} />Print / Save PDF</button></div></header><div className="published-content"><PortfolioRenderer portfolio={portfolio} width={width} /></div></div>;
}
