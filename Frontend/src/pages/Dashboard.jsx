import { useCallback, useEffect, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Copy, FilePlus2, FolderOpen, Layers3, LogOut, Trash2 } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { listPortfolios, savePortfolio, duplicatePortfolio, deletePortfolio } from '../services/api';

function updatedLabel(value) {
  if (!value) return 'Not updated yet';
  const date = new Date(value);
  return Number.isNaN(date.valueOf()) ? 'Not updated yet' : `Updated ${date.toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' })}`;
}

export default function Dashboard() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [items, setItems] = useState(null);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [busy, setBusy] = useState(null);
  const busyRef = useRef(false);

  const refresh = useCallback(async () => {
    const result = await listPortfolios();
    setItems(result.portfolios || []);
    return result.portfolios || [];
  }, []);
  useEffect(() => {
    let live = true;
    listPortfolios().then((result) => { if (live) setItems(result.portfolios || []); })
      .catch((reason) => { if (live) setError(reason?.message || 'Could not load portfolios.'); });
    return () => { live = false; };
  }, []);

  const create = async () => {
    if (busyRef.current) return;
    busyRef.current = true; setBusy('create'); setError(''); setNotice('');
    try {
      const result = await savePortfolio({ title: 'Untitled Portfolio', blocks: [], theme: {} });
      navigate(`/editor?portfolio=${encodeURIComponent(result.portfolio._id)}`);
    } catch (reason) { setError(reason?.message || 'Could not create a portfolio.'); }
    finally { busyRef.current = false; setBusy(null); }
  };

  const manage = async (action, id) => {
    if (busyRef.current) return;
    if (action === 'delete' && !window.confirm('Delete this portfolio? This cannot be undone.')) return;
    busyRef.current = true; setBusy(`${action}:${id}`); setError(''); setNotice('');
    try {
      if (action === 'delete') await deletePortfolio(id);
      else await duplicatePortfolio(id);
      await refresh();
      setNotice(action === 'delete' ? 'Portfolio deleted.' : 'Portfolio duplicated.');
    } catch (reason) { setError(reason?.message || 'Portfolio action failed. Please try again.'); }
    finally { busyRef.current = false; setBusy(null); }
  };

  const portfolios = items || [];
  const publishedCount = portfolios.filter((item) => item.published).length;
  const draftCount = portfolios.length - publishedCount;
  const initials = (user?.name || user?.email || 'P').split(/[\s@]+/).filter(Boolean).slice(0, 2).map((part) => part[0]).join('').toUpperCase();

  return <div className="dashboard-page">
    <header className="dashboard-header">
      <Link to="/dashboard" className="dashboard-brand" aria-label="Pagecraft dashboard"><span className="dashboard-brand-mark"><Layers3 size={19} /></span>Pagecraft</Link>
      <div className="dashboard-account"><span className="dashboard-avatar" aria-hidden="true">{initials}</span><span className="dashboard-account-name">{user?.name || 'Your account'}</span><button className="dashboard-logout" onClick={logout}><LogOut size={16} />Log out</button></div>
    </header>
    <main className="dashboard-main">
      <section className="dashboard-intro"><div><p className="dashboard-eyebrow">YOUR WORKSPACE</p><h1>Your portfolios</h1><p className="dashboard-subtitle">Build, refine and share your professional story.</p></div><button className="dashboard-primary" onClick={create} disabled={busy === 'create'}><FilePlus2 size={17} />{busy === 'create' ? 'Creating…' : 'Create portfolio'}</button></section>

      <section className="dashboard-stats" aria-label="Portfolio overview">
        <article className="dashboard-stat"><span>Total portfolios</span><strong>{items === null ? '—' : portfolios.length}</strong><small>Across your workspace</small></article>
        <article className="dashboard-stat"><span>Published</span><strong>{items === null ? '—' : publishedCount}</strong><small>Live and shareable</small></article>
        <article className="dashboard-stat"><span>Drafts</span><strong>{items === null ? '—' : draftCount}</strong><small>Ready for your next edit</small></article>
      </section>

      <section className="dashboard-library">
        <div className="dashboard-section-heading"><div><h2>All portfolios</h2><p>Manage your portfolio projects in one place.</p></div>{items !== null && <span className="dashboard-count">{portfolios.length} {portfolios.length === 1 ? 'portfolio' : 'portfolios'}</span>}</div>
        {error && <div className="dashboard-alert" role="alert"><span>{error}</span><button onClick={() => { setError(''); refresh().catch((reason) => setError(reason.message)); }}>Try again</button></div>}
        {notice && <p className="dashboard-notice" role="status">{notice}</p>}
        {items === null ? <div className="dashboard-loading" role="status"><span className="loading-spinner" aria-hidden="true" />Loading your portfolios…</div> : portfolios.length === 0 ? <div className="dashboard-empty"><div className="dashboard-empty-icon"><FolderOpen size={25} /></div><h3>Your workspace is ready</h3><p>Create your first portfolio and start shaping the story you want to share.</p><button className="dashboard-primary" onClick={create} disabled={busy === 'create'}><FilePlus2 size={17} />Create your first portfolio</button></div> : <div className="portfolio-grid">{portfolios.map((item) => {
          const operation = busy?.endsWith(`:${item._id}`) ? busy.split(':')[0] : null;
          return <article className="portfolio-card" key={item._id}>
            <div className="portfolio-card-preview"><span className="portfolio-preview-top"><i /><i /><i /></span><div className="portfolio-preview-layout"><span className="portfolio-preview-lines"><i /><i /><i /></span><span className="portfolio-preview-shape" /></div><span className="portfolio-preview-brand">pagecraft</span></div>
            <div className="portfolio-card-content"><div className="portfolio-card-title-row"><h3>{item.title || 'Untitled Portfolio'}</h3><span className={`portfolio-status ${item.published ? 'is-published' : ''}`}><i />{item.published ? 'Published' : 'Draft'}</span></div><p className="portfolio-updated">{updatedLabel(item.updatedAt)}{item.published ? ` · ${Number(item.visitCount) || 0} public visits` : ''}</p><div className="portfolio-card-actions"><Link className="portfolio-open" to={`/editor?portfolio=${encodeURIComponent(item._id)}`}><FolderOpen size={15} />Open editor</Link><div className="portfolio-secondary-actions"><button aria-label={`Duplicate ${item.title || 'portfolio'}`} title="Duplicate portfolio" disabled={Boolean(busy)} onClick={() => manage('duplicate', item._id)}>{operation === 'duplicate' ? <span className="button-spinner" /> : <Copy size={15} />}</button><button className="portfolio-delete" aria-label={`Delete ${item.title || 'portfolio'}`} title="Delete portfolio" disabled={Boolean(busy)} onClick={() => manage('delete', item._id)}>{operation === 'delete' ? <span className="button-spinner" /> : <Trash2 size={15} />}</button></div></div></div>
          </article>;
        })}</div>}
      </section>
    </main>
  </div>;
}
