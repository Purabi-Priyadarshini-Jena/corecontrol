import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';

const AuthWrap = ({ children, title, subtitle }) => (
  <div style={{
    minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center',
    background: 'var(--bg-primary)', padding: 20, position: 'relative', overflow: 'hidden'
  }}>
    {/* Background decoration */}
    <div style={{
      position: 'absolute', top: '20%', left: '10%', width: 400, height: 400,
      background: 'radial-gradient(circle, rgba(0,212,255,0.06) 0%, transparent 70%)',
      borderRadius: '50%', pointerEvents: 'none'
    }} />
    <div style={{
      position: 'absolute', bottom: '15%', right: '10%', width: 300, height: 300,
      background: 'radial-gradient(circle, rgba(124,58,237,0.08) 0%, transparent 70%)',
      borderRadius: '50%', pointerEvents: 'none'
    }} />

    <div style={{ width: '100%', maxWidth: 440 }}>
      <div style={{ textAlign: 'center', marginBottom: 32 }}>
        <div style={{ fontFamily: 'var(--font-mono)', fontSize: 24, fontWeight: 700, color: 'var(--accent)', letterSpacing: 3, marginBottom: 8 }}>
          CORE<span style={{ color: 'var(--text-secondary)' }}>CTRL</span>
        </div>
        <h2 style={{ fontSize: 22, fontWeight: 700, marginBottom: 6 }}>{title}</h2>
        <p style={{ color: 'var(--text-secondary)', fontSize: 14 }}>{subtitle}</p>
      </div>
      <div className="card" style={{ padding: 32 }}>
        {children}
      </div>
    </div>
  </div>
);

export function LoginPage() {
  const [form, setForm] = useState({ email: '', password: '' });
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await login(form.email, form.password);
      toast.success('Welcome back!');
      navigate('/dashboard');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Login failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthWrap title="Welcome back" subtitle="Sign in to your CoreControl account">
      <form onSubmit={handleSubmit}>
        <div className="input-group">
          <label className="input-label">Email Address</label>
          <input className="input" type="email" placeholder="you@company.com" value={form.email}
            onChange={e => setForm(p => ({ ...p, email: e.target.value }))} required />
        </div>
        <div className="input-group">
          <label className="input-label">Password</label>
          <input className="input" type="password" placeholder="••••••••" value={form.password}
            onChange={e => setForm(p => ({ ...p, password: e.target.value }))} required />
        </div>
        <div style={{ display: 'flex', justifyContent: 'flex-end', marginBottom: 20 }}>
          <Link to="/forgot-password" style={{ fontSize: 13, color: 'var(--accent)', textDecoration: 'none' }}>
            Forgot password?
          </Link>
        </div>
        <button className="btn btn-primary btn-lg" style={{ width: '100%' }} disabled={loading}>
          {loading ? 'Signing in...' : 'Sign In'}
        </button>
      </form>
      <p style={{ textAlign: 'center', marginTop: 20, fontSize: 14, color: 'var(--text-secondary)' }}>
        Don't have an account?{' '}
        <Link to="/register" style={{ color: 'var(--accent)', textDecoration: 'none', fontWeight: 600 }}>Register</Link>
      </p>
      <div style={{ marginTop: 20, padding: 14, background: 'var(--bg-elevated)', borderRadius: 8, fontSize: 12, color: 'var(--text-muted)' }}>
        <strong style={{ color: 'var(--text-secondary)' }}>Demo:</strong><br />
        admin@corecontrol.com / Admin@1234
      </div>
    </AuthWrap>
  );
}

export function RegisterPage() {
  const [form, setForm] = useState({ name: '', email: '', password: '', department: '' });
  const [loading, setLoading] = useState(false);
  const [done, setDone] = useState(false);
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const { authAPI } = await import('../services/api');
      await authAPI.register(form);
      setDone(true);
      toast.success('Account created! Check your email.');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Registration failed');
    } finally {
      setLoading(false);
    }
  };

  if (done) return (
    <AuthWrap title="Check your email" subtitle="We sent you a verification link">
      <div style={{ textAlign: 'center', padding: '20px 0' }}>
        <div style={{ fontSize: 48, marginBottom: 16 }}>📧</div>
        <p style={{ color: 'var(--text-secondary)', lineHeight: 1.7 }}>
          A verification link has been sent to <strong style={{ color: 'var(--accent)' }}>{form.email}</strong>.<br />
          Click the link to activate your account.
        </p>
        <button className="btn btn-secondary" style={{ marginTop: 20 }} onClick={() => navigate('/login')}>
          Go to Login
        </button>
      </div>
    </AuthWrap>
  );

  return (
    <AuthWrap title="Create an account" subtitle="Join your team on CoreControl">
      <form onSubmit={handleSubmit}>
        <div className="input-group">
          <label className="input-label">Full Name</label>
          <input className="input" placeholder="John Smith" value={form.name}
            onChange={e => setForm(p => ({ ...p, name: e.target.value }))} required />
        </div>
        <div className="input-group">
          <label className="input-label">Email Address</label>
          <input className="input" type="email" placeholder="you@company.com" value={form.email}
            onChange={e => setForm(p => ({ ...p, email: e.target.value }))} required />
        </div>
        <div className="input-group">
          <label className="input-label">Department</label>
          <input className="input" placeholder="Engineering" value={form.department}
            onChange={e => setForm(p => ({ ...p, department: e.target.value }))} />
        </div>
        <div className="input-group">
          <label className="input-label">Password</label>
          <input className="input" type="password" placeholder="Min. 6 characters" value={form.password}
            onChange={e => setForm(p => ({ ...p, password: e.target.value }))} required minLength={6} />
        </div>
        <button className="btn btn-primary btn-lg" style={{ width: '100%', marginTop: 8 }} disabled={loading}>
          {loading ? 'Creating account...' : 'Create Account'}
        </button>
      </form>
      <p style={{ textAlign: 'center', marginTop: 20, fontSize: 14, color: 'var(--text-secondary)' }}>
        Already have an account?{' '}
        <Link to="/login" style={{ color: 'var(--accent)', textDecoration: 'none', fontWeight: 600 }}>Login</Link>
      </p>
    </AuthWrap>
  );
}

export function ForgotPasswordPage() {
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [sent, setSent] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const { authAPI } = await import('../services/api');
      await authAPI.forgotPassword(email);
      setSent(true);
    } catch {
      toast.error('Something went wrong');
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthWrap title="Reset your password" subtitle="We'll send you a reset link">
      {sent ? (
        <div style={{ textAlign: 'center', padding: '20px 0', color: 'var(--text-secondary)' }}>
          <div style={{ fontSize: 40, marginBottom: 12 }}>✅</div>
          If <strong style={{ color: 'var(--accent)' }}>{email}</strong> is registered, you'll receive a reset link shortly.
        </div>
      ) : (
        <form onSubmit={handleSubmit}>
          <div className="input-group">
            <label className="input-label">Email Address</label>
            <input className="input" type="email" placeholder="you@company.com" value={email}
              onChange={e => setEmail(e.target.value)} required />
          </div>
          <button className="btn btn-primary btn-lg" style={{ width: '100%' }} disabled={loading}>
            {loading ? 'Sending...' : 'Send Reset Link'}
          </button>
        </form>
      )}
      <p style={{ textAlign: 'center', marginTop: 20, fontSize: 14, color: 'var(--text-secondary)' }}>
        <Link to="/login" style={{ color: 'var(--accent)', textDecoration: 'none' }}>← Back to login</Link>
      </p>
    </AuthWrap>
  );
}

export function ResetPasswordPage() {
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [done, setDone] = useState(false);
  const navigate = useNavigate();
  const token = window.location.pathname.split('/').pop();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const { authAPI } = await import('../services/api');
      await authAPI.resetPassword(token, password);
      setDone(true);
      setTimeout(() => navigate('/login'), 2000);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Reset failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthWrap title="Set new password" subtitle="Enter your new password below">
      {done ? (
        <div style={{ textAlign: 'center', color: 'var(--green)' }}>✅ Password reset! Redirecting to login...</div>
      ) : (
        <form onSubmit={handleSubmit}>
          <div className="input-group">
            <label className="input-label">New Password</label>
            <input className="input" type="password" placeholder="Min. 6 characters" value={password}
              onChange={e => setPassword(e.target.value)} required minLength={6} />
          </div>
          <button className="btn btn-primary btn-lg" style={{ width: '100%' }} disabled={loading}>
            {loading ? 'Resetting...' : 'Reset Password'}
          </button>
        </form>
      )}
    </AuthWrap>
  );
}

export function VerifyEmailPage() {
  const [status, setStatus] = useState('loading');
  const token = window.location.pathname.split('/').pop();

  React.useEffect(() => {
    const verify = async () => {
      try {
        const { authAPI } = await import('../services/api');
        await authAPI.verifyEmail(token);
        setStatus('success');
      } catch {
        setStatus('error');
      }
    };
    verify();
  }, [token]);

  return (
    <AuthWrap title="Email Verification" subtitle="">
      <div style={{ textAlign: 'center', padding: '20px 0' }}>
        {status === 'loading' && <><div className="loading-spinner" style={{ margin: '0 auto 16px' }} /><p style={{ color: 'var(--text-secondary)' }}>Verifying...</p></>}
        {status === 'success' && <><div style={{ fontSize: 40, marginBottom: 12 }}>✅</div><p style={{ color: 'var(--green)' }}>Email verified! <Link to="/login" style={{ color: 'var(--accent)' }}>Login now</Link></p></>}
        {status === 'error' && <><div style={{ fontSize: 40, marginBottom: 12 }}>❌</div><p style={{ color: 'var(--red)' }}>Invalid or expired link. <Link to="/login" style={{ color: 'var(--accent)' }}>Go to login</Link></p></>}
      </div>
    </AuthWrap>
  );
}

export default LoginPage;
