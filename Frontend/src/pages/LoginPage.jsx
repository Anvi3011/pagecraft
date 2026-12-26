import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Eye, EyeOff, Layers3, LockKeyhole } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export default function LoginPage() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ email: '', password: '' });
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const handleSubmit = async (event) => {
    event.preventDefault();
    if (submitting) return;
    setError(''); setSubmitting(true);
    try { await login(form); navigate('/dashboard'); }
    catch (reason) { setError(reason?.status === 401 ? 'Email or password is incorrect.' : reason?.status ? (reason.message || 'Unable to sign in.') : 'Pagecraft could not connect. Check your connection and try again.'); }
    finally { setSubmitting(false); }
  };
  return <main className="auth-page"><Link to="/" className="auth-brand"><span className="dashboard-brand-mark"><Layers3 size={19} /></span>Pagecraft</Link><section className="auth-card" aria-labelledby="login-heading"><div className="auth-card-icon"><LockKeyhole size={22} /></div><p className="auth-eyebrow">WELCOME BACK</p><h1 id="login-heading">Sign in to Pagecraft</h1><p className="auth-subtitle">Pick up where your portfolio left off.</p><form className="auth-form" onSubmit={handleSubmit}>
    <label className="auth-field"><span>Email address</span><input autoComplete="email" id="email" name="email" type="email" required value={form.email} onChange={(event) => setForm({ ...form, email: event.target.value })} placeholder="you@example.com" /></label>
    <label className="auth-field"><span>Password</span><span className="auth-password-wrap"><input autoComplete="current-password" id="password" name="password" type={showPassword ? 'text' : 'password'} required value={form.password} onChange={(event) => setForm({ ...form, password: event.target.value })} placeholder="Enter your password" /><button type="button" className="auth-password-toggle" aria-label={showPassword ? 'Hide password' : 'Show password'} onClick={() => setShowPassword((value) => !value)}>{showPassword ? <EyeOff size={17} /> : <Eye size={17} />}</button></span></label>
    {error && <p className="auth-error" role="alert">{error}</p>}<button className="auth-submit" type="submit" disabled={submitting}>{submitting ? 'Signing in…' : 'Sign in'}</button>
  </form><p className="auth-switch">New to Pagecraft? <Link to="/register">Create an account</Link></p></section><Link className="auth-back" to="/">← Back to home</Link></main>;
}
