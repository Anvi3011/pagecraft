import { useState } from 'react';
import { ArrowRight, Layers, LockKeyhole, Sparkles } from 'lucide-react';
import { fetchFromAPI } from '../services/api.js';
import './auth.css';

export default function AuthPage({ mode = 'login', onAuthenticated, onModeChange }) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const signup = mode === 'signup';
  async function submit(event) {
    event.preventDefault(); setBusy(true); setError('');
    const form = new FormData(event.currentTarget);
    try {
      const data = await fetchFromAPI(`/auth/${signup ? 'register' : 'login'}`, { method: 'POST', body: JSON.stringify({ name: form.get('name'), email: form.get('email'), password: form.get('password') }) });
      onAuthenticated({ token: data.token, user: data.user });
    } catch (reason) { setError(reason.message || 'We could not sign you in. Please try again.'); }
    finally { setBusy(false); }
  }
  return <main className="auth-page">
    <section className="auth-story"><a className="auth-logo" href="/login"><span><Layers size={19} /></span> pagecraft</a><div className="auth-story-content"><span className="auth-eyebrow"><Sparkles size={14} /> YOUR WORK, BEAUTIFULLY PRESENTED</span><h1>Make your next opportunity<br />feel inevitable.</h1><p>Build a portfolio that tells your story, shows your work, and gives people a reason to reach out.</p><div className="auth-showcase"><div className="showcase-bar"><span></span><span></span><span></span></div><div className="showcase-content"><div className="showcase-copy"><i>DESIGNER · BROOKLYN, NY</i><b>Thoughtful design<br />for a changing world.</b><small>Independent designer making clear, useful digital experiences.</small></div><div className="showcase-art"><div></div><span></span></div></div><div className="showcase-foot"><span>SELECTED WORK</span><span>01 — 04</span></div></div></div><div className="auth-story-footer">A clearer way to share what you do.</div></section>
    <section className="auth-main"><div className="auth-form-wrap"><div className="auth-mobile-logo"><Layers size={18}/> pagecraft</div><span className="auth-welcome">{signup ? 'GET STARTED' : 'WELCOME BACK'}</span><h2>{signup ? 'Create your account' : 'Sign in to Pagecraft'}</h2><p className="auth-subtitle">{signup ? 'Start building a portfolio that feels like you.' : 'Pick up where your best work left off.'}</p>
      <form className="auth-form" onSubmit={submit}>
        {signup && <label>Your name<input name="name" autoComplete="name" required minLength="2" maxLength="80" placeholder="e.g. Alex Morgan" /></label>}
        <label>Email address<input name="email" type="email" autoComplete="email" required maxLength="254" placeholder="you@example.com" /></label>
        <label>Password<input name="password" type="password" autoComplete={signup ? 'new-password' : 'current-password'} required minLength={signup ? 10 : 1} maxLength="128" placeholder={signup ? 'At least 10 characters' : 'Your password'} /></label>
        {signup && <small className="password-hint">Use at least 10 characters, including an uppercase letter, lowercase letter, and number.</small>}
        {error && <div className="auth-error" role="alert"><LockKeyhole size={15}/>{error}{error.includes('already exists') && <button type="button" onClick={() => onModeChange('login')}>Sign in instead</button>}</div>}
        <button className="auth-submit" disabled={busy}>{busy ? 'Please wait…' : signup ? 'Create account' : 'Sign in'}<ArrowRight size={16}/></button>
      </form>
      <p className="auth-switch">{signup ? 'Already have an account?' : 'New to Pagecraft?'} <button type="button" onClick={() => onModeChange(signup ? 'login' : 'signup')}>{signup ? 'Sign in' : 'Create an account'}</button></p>
      <p className="auth-legal">By continuing, you agree to keep your account secure and use Pagecraft responsibly.</p>
    </div><div className="auth-bottom">© {new Date().getFullYear()} Pagecraft</div></section>
  </main>;
}
