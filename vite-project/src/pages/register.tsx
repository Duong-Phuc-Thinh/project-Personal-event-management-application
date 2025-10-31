import { useState } from 'react';
import type { FormEvent } from 'react';
import { isAxiosError } from 'axios';
import { Link, useNavigate } from 'react-router-dom';
import { authApi } from '../api/authApi';
import '../css/login.css';
import logo from '../assets/img/fce0042cca5b6e2508cf4ff2bc1e084090c613c0.png';

type Toast = { type: 'success' | 'error'; message: string };

const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const usernameRegex = /^[a-zA-Z0-9_]{3,20}$/;
const passwordRegex =
  /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[!@#$%^&*()_\-+=\[{\]}|\\:;"'<>,.?/~`]).{8,}$/;

const Register = () => {
  const navigate = useNavigate();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [toast, setToast] = useState<Toast | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const showToast = (data: Toast) => setToast(data);

  const resetForm = () => {
    setName('');
    setEmail('');
    setPassword('');
    setConfirmPassword('');
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setToast(null);

    const trimmedName = name.trim();
    const trimmedEmail = email.trim();
    const errors: string[] = [];

    if (!trimmedName) {
      errors.push('Username is required.');
    } else if (!usernameRegex.test(trimmedName)) {
      errors.push('Username must be 3-20 characters using letters, numbers or _.');
    }

    if (!trimmedEmail) errors.push('Email is required.');
    if (trimmedEmail && !emailRegex.test(trimmedEmail)) errors.push('Email format is invalid.');
    if (!password) errors.push('Password is required.');
    if (password && !passwordRegex.test(password)) {
      errors.push(
        'Password must be at least 8 characters and include upper, lower, number and special character.',
      );
    }
    if (password !== confirmPassword) errors.push('Confirmation password does not match.');

    if (errors.length) {
      showToast({ type: 'error', message: errors.join('\n') });
      return;
    }

    try {
      setIsSubmitting(true);
      const existingUser = await authApi.findByEmail(trimmedEmail);
      if (existingUser) {
        showToast({ type: 'error', message: 'This email has already been registered.' });
        setIsSubmitting(false);
        return;
      }

      await authApi.register({ name: trimmedName, email: trimmedEmail, password });
      resetForm();
      navigate('/login', {
        replace: true,
        state: { successMessage: 'Registration successful! Please sign in.' },
      });
    } catch (error) {
      if (isAxiosError(error) && !error.response) {
        showToast({
          type: 'error',
          message: 'Cannot reach the API server. Please run `npm run api` (or `npm run dev:full`) and try again.',
        });
      } else {
        showToast({
          type: 'error',
          message: 'Unable to register right now. Please try again later.',
        });
      }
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
        <h1 className="auth-card__title">Create an account</h1>
        <p className="auth-card__subtitle">Join us to keep your event boards organised.</p>

        <form className="auth-form" onSubmit={handleSubmit} noValidate>
          <div className="auth-field">
            <label htmlFor="register-name">Username</label>
            <input
              id="register-name"
              type="text"
              autoComplete="username"
              value={name}
              onChange={(event) => setName(event.target.value)}
              placeholder="e.g. nguyenvana"
            />
            <small className="auth-hint">Use 3-20 characters containing letters, numbers or underscore.</small>
          </div>

          <div className="auth-field">
            <label htmlFor="register-email">Email</label>
            <input
              id="register-email"
              type="email"
              autoComplete="email"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              placeholder="email@example.com"
            />
          </div>

          <div className="auth-field">
            <label htmlFor="register-password">Password</label>
            <input
              id="register-password"
              type="password"
              autoComplete="new-password"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              placeholder="Enter a strong password"
            />
            <small className="auth-hint">
              At least 8 characters including uppercase, lowercase, number and special character.
            </small>
          </div>

          <div className="auth-field">
            <label htmlFor="register-confirm">Confirm password</label>
            <input
              id="register-confirm"
              type="password"
              autoComplete="new-password"
              value={confirmPassword}
              onChange={(event) => setConfirmPassword(event.target.value)}
              placeholder="Re-enter your password"
            />
          </div>

          <button type="submit" className="auth-submit" disabled={isSubmitting}>
            {isSubmitting ? 'Creating account…' : 'Register'}
          </button>
        </form>

        <p className="auth-footer">
          Already have an account?{' '}
          <Link to="/login" className="auth-link">
            Sign in
          </Link>
        </p>
      </div>
    </div>
  );
};

export default Register;
