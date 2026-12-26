import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Eye, EyeOff, Layers3, UserRoundPlus } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export default function RegisterPage() {
  const { register } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ name: '', email: '', password: '', confirmPassword: '' });
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const handleSubmit = async (event) => {
    event.preventDefault();
    if (submitting) return;
    if (form.password.length < 6) { setError('Use a password with at least 6 characters.'); return; }
    if (form.password !== form.confirmPassword) { setError('Passwords do not match.'); return; }
    setError(''); setSubmitting(true);
    try { await register({ name: form.name.trim(), email: form.email.trim(), password: form.password }); navigate('/dashboard'); }
    catch (reason) { setError(reason?.status ? (reason.message || 'Unable to create your account.') : 'Pagecraft could not connect. Check your connection and try again.'); }
    finally { setSubmitting(false); }
  };
  const update = (event) => setForm((current) => ({ ...current, [event.target.name]: event.target.value }));
  return <main className="auth-page"><Link to="/" className="auth-brand"><span className="dashboard-brand-mark"><Layers3 size={19} /></span>Pagecraft</Link><section className="auth-card auth-card-register" aria-labelledby="register-heading"><div className="auth-card-icon"><UserRoundPlus size={22} /></div><p className="auth-eyebrow">GET STARTED</p><h1 id="register-heading">Create your account</h1><p className="auth-subtitle">Make a portfolio that feels like you.</p><form className="auth-form" onSubmit={handleSubmit}>
    <label className="auth-field"><span>Your name</span><input autoComplete="name" id="name" name="name" type="text" required maxLength={100} value={form.name} onChange={update} placeholder="Alex Morgan" /></label>
    <label className="auth-field"><span>Email address</span><input autoComplete="email" id="email" name="email" type="email" required value={form.email} onChange={update} placeholder="you@example.com" /></label>
    <label className="auth-field"><span>Password</span><span className="auth-password-wrap"><input autoComplete="new-password" id="password" name="password" type={showPassword ? 'text' : 'password'} required minLength={6} value={form.password} onChange={update} placeholder="At least 6 characters" /><button type="button" className="auth-password-toggle" aria-label={showPassword ? 'Hide password' : 'Show password'} onClick={() => setShowPassword((value) => !value)}>{showPassword ? <EyeOff size={17} /> : <Eye size={17} />}</button></span></label>
    <label className="auth-field"><span>Confirm password</span><span className="auth-password-wrap"><input autoComplete="new-password" id="confirmPassword" name="confirmPassword" type={showConfirm ? 'text' : 'password'} required minLength={6} value={form.confirmPassword} onChange={update} placeholder="Enter your password again" /><button type="button" className="auth-password-toggle" aria-label={showConfirm ? 'Hide confirmation' : 'Show confirmation'} onClick={() => setShowConfirm((value) => !value)}>{showConfirm ? <EyeOff size={17} /> : <Eye size={17} />}</button></span></label>
    {error && <p className="auth-error" role="alert">{error}</p>}<button className="auth-submit" type="submit" disabled={submitting}>{submitting ? 'Creating account…' : 'Create account'}</button>
  </form><p className="auth-switch">Already have an account? <Link to="/login">Sign in</Link></p></section><Link className="auth-back" to="/">← Back to home</Link></main>;
}
