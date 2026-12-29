import EditorShell from './components/editor/EditorShell.jsx';
import AuthPage from './components/AuthPage.jsx';
import './App.css';
import { useEffect, useRef, useState } from 'react';
import PortfolioRenderer from './components/blocks/PortfolioRenderer.jsx';
import { fetchFromAPI } from './services/api.js';

export default function App() {
  const [published, setPublished] = useState(null);
  const publicUpdatedAt = useRef(0);
  const [session, setSession] = useState(() => { try { const value = JSON.parse(localStorage.getItem('pagecraft-session') || 'null'); return value?.token && value?.user ? value : null; } catch { localStorage.removeItem('pagecraft-session'); return null; } });
  const [path, setPath] = useState(window.location.pathname);
  const navigate = (next) => { window.history.pushState({}, '', next); setPath(next); };
  useEffect(() => { const onPop = () => setPath(window.location.pathname); window.addEventListener('popstate', onPop); return () => window.removeEventListener('popstate', onPop); }, []);
  const slug = window.location.pathname.startsWith('/published/') ? window.location.pathname.slice('/published/'.length) : null;
  useEffect(() => {
    if (!slug) return;
    if (!/^[a-f\d]{36}$/.test(slug)) { setPublished(false); return; }
    let active = true;
    let timer;
    const refresh = async () => {
      try {
        const { portfolio } = await fetchFromAPI(`/public/${slug}`, { cache: 'no-store' });
        if (!active) return;
        const version = new Date(portfolio.updatedAt || portfolio.publishedAt || 0).getTime();
        if (version >= publicUpdatedAt.current) {
          publicUpdatedAt.current = version;
          setPublished((current) => JSON.stringify(current) === JSON.stringify(portfolio) ? current : portfolio);
        }
      } catch {
        if (active && publicUpdatedAt.current === 0) setPublished(false);
      } finally {
        if (active) timer = window.setTimeout(refresh, 1500);
      }
    };
    publicUpdatedAt.current = 0;
    refresh();
    return () => { active = false; window.clearTimeout(timer); };
  }, [slug]);
  if (slug) return <div className="public-page-wrap">{published === null ? <p className="public-loading">Loading portfolio…</p> : published ? <><div className="public-live-status" aria-live="polite"><span />Live portfolio</div><PortfolioRenderer portfolio={published} /></> : <p role="alert">This published portfolio is unavailable.</p>}</div>;
  if (!session) {
    const mode = path === '/signup' ? 'signup' : 'login';
    return <AuthPage mode={mode} onModeChange={(next) => navigate(next === 'signup' ? '/signup' : '/login')} onAuthenticated={(next) => { localStorage.setItem('pagecraft-session', JSON.stringify(next)); setSession(next); navigate('/'); }} />;
  }
  return <EditorShell session={session} onLogout={() => { localStorage.removeItem('pagecraft-session'); setSession(null); navigate('/login'); }} />;
}
