import {  useEffect, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import '../css/login.css';
import logo from '../assets/img/fce0042cca5b6e2508cf4ff2bc1e084090c613c0.png';
import { useAppDispatch, useAppSelector } from '../store/hooks';
import { loginUser, selectAuth } from '../features/auth/authSlice';

type Toast = { type: 'success' | 'error'; message: string };
type LocationState = { successMessage?: string } | null;

const REMEMBER_STORAGE_KEY = 'pe-remember-login';

const Login = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const dispatch = useAppDispatch();
  const { user, status } = useAppSelector(selectAuth);
  console.log(user)

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [rememberMe, setRememberMe] = useState(false);
  const [toast, setToast] = useState<Toast | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const loading = isSubmitting || status === 'loading';

  useEffect(() => {
    const saved = localStorage.getItem(REMEMBER_STORAGE_KEY);
    if (!saved) return;
    try {
      const parsed = JSON.parse(saved) as { email?: string; password?: string };
      if (parsed.email) setEmail(parsed.email);
      if (parsed.password) setPassword(parsed.password);
      setRememberMe(true);
    } catch {
      localStorage.removeItem(REMEMBER_STORAGE_KEY);
    }
  }, []);

  useEffect(() => {
    const state = location.state as LocationState;
    if (state?.successMessage) {
      setToast({ type: 'success', message: state.successMessage });
      navigate(location.pathname, { replace: true, state: null });
    }
  }, [location, navigate]);

  useEffect(() => {
    if (user) {
      const state = location.state as { from?: { pathname: string } } | null;
      const redirectTo = state?.from?.pathname ?? '/dashboard';
      navigate(redirectTo, { replace: true, state: null });
    }
  }, [location.state, navigate, user]);

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setToast(null);

    const trimmedEmail = email.trim();
    const errors: string[] = [];

    if (!trimmedEmail) errors.push('Email is required.');
    if (!password) errors.push('Password is required.');

    if (errors.length) {
      setToast({ type: 'error', message: errors.join('\n') });
      return;
    }

    try {
      setIsSubmitting(true);
      await dispatch(loginUser({ email: trimmedEmail, password })).unwrap();
      setToast({ type: 'success', message: 'Signed in successfully.' });

      if (rememberMe) {
        localStorage.setItem(
          REMEMBER_STORAGE_KEY,
          JSON.stringify({ email: trimmedEmail, password }),
        );
      } else {
        localStorage.removeItem(REMEMBER_STORAGE_KEY);
      }
    } catch (error) {
      setToast({
        type: 'error',
        message: typeof error === 'string' ? error : 'Unable to sign in right now.',
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="auth-wrapper">
      <div className="auth-toast-container">
        {toast ? (
          <div className={`auth-toast auth-toast--${toast.type}`}>
            <button className="auth-toast__close" onClick={() => setToast(null)} aria-label="Close notification">
              ×
            </button>
            <div className="auth-toast__heading">{toast.type === 'error' ? 'Error' : 'Success'}</div>
            <p className="auth-toast__message">{toast.message}</p>
          </div>
        ) : null}
      </div>

      <div className="auth-card">
        <img src={logo} alt="Logo" className="auth-card__logo" />
        <h1 className="auth-card__title">Welcome back</h1>
        <p className="auth-card__subtitle">Sign in to manage every board in your workspace.</p>

        <form className="auth-form" onSubmit={handleSubmit} noValidate>
          <div className="auth-field">
            <label htmlFor="login-email">Email</label>
            <input
              id="login-email"
              type="email"
              autoComplete="email"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              placeholder="email@example.com"
            />
          </div>

          <div className="auth-field">
            <label htmlFor="login-password">Password</label>
            <input
              id="login-password"
              type="password"
              autoComplete="current-password"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              placeholder="Enter your password"
            />
          </div>

          <div className="auth-remember">
            <label className="auth-checkbox">
              <input
                type="checkbox"
                checked={rememberMe}
                onChange={(event) => setRememberMe(event.target.checked)}
              />
              <span>Remember me</span>
            </label>
          </div>

          <button type="submit" className="auth-submit" disabled={loading}>
            {loading ? 'Signing in…' : 'Sign in'}
          </button>
        </form>

        <p className="auth-footer">
          Don&apos;t have an account?{' '}
          <Link to="/register" className="auth-link">
            Register now
          </Link>
        </p>
      </div>
    </div>
  );
};

export default Login;
