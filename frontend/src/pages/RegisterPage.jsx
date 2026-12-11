import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import './AuthPages.css';

const REGISTER_IMAGE =
  'https://images.unsplash.com/photo-1504674900247-0877df9cc836?auto=format&fit=crop&w=900&q=80';

export default function RegisterPage() {
  const { register } = useAuth();
  const navigate = useNavigate();

  const [form, setForm] = useState({
    name: '',
    age: '',
    email: '',
    password: '',
    height: '',
    weight: '',
  });
  const [showPassword, setShowPassword] = useState(false);
  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState('');
  const [successMessage, setSuccessMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const updateField = (key, value) => {
    setForm((prev) => ({ ...prev, [key]: value }));
    if (errors[key]) {
      setErrors((prev) => ({ ...prev, [key]: '' }));
    }
  };

  const validate = () => {
    const next = {};
    const trimmedName = form.name.trim();
    if (!trimmedName || trimmedName.length < 3) {
      next.name = 'Name must be at least 3 characters';
    }

    const ageNum = Number(form.age);
    if (!form.age || !Number.isFinite(ageNum) || ageNum < 16 || ageNum > 120) {
      next.age = 'Age must be 16 or older';
    }

    if (!form.email.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) {
      next.email = 'Enter a valid email address';
    }

    if (!form.password || form.password.length < 8) {
      next.password = 'Password must be at least 8 characters';
    }

    const heightNum = Number(form.height);
    if (!form.height || !Number.isFinite(heightNum) || heightNum < 50 || heightNum > 260) {
      next.height = 'Enter height in cm (50–260)';
    }

    const weightNum = Number(form.weight);
    if (!form.weight || !Number.isFinite(weightNum) || weightNum < 20 || weightNum > 400) {
      next.weight = 'Enter weight in kg (20–400)';
    }

    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setServerError('');
    setSuccessMessage('');

    if (!validate()) return;

    setSubmitting(true);
    try {
      await register({
        name: form.name.trim(),
        age: Number(form.age),
        email: form.email.trim().toLowerCase(),
        password: form.password,
        height: Number(form.height),
        weight: Number(form.weight),
      });

      setSuccessMessage('Account created! Redirecting you to sign in…');
      navigate('/login', {
        replace: true,
        state: {
          registeredSuccess: true,
          registeredEmail: form.email.trim().toLowerCase(),
        },
      });
    } catch (err) {
      setServerError(err.message || 'Could not create your account. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <main className="auth-page">
      <div className="container">
        <div className="auth-layout">
          <aside className="auth-aside">
            <div className="auth-aside-photo">
              <img src={REGISTER_IMAGE} alt="Whole food meal plated on ceramic dish" />
            </div>
            <div className="auth-aside-copy">
              <span className="eyebrow auth-aside-eyebrow">Your Nutrition Baseline</span>
              <h2>Simple details once, thoughtful guidance every day.</h2>
              <p>
                Your height and weight calculate your BMI right on your journal, while your
                daily calorie target stays completely in your hands.
              </p>
            </div>
          </aside>

          <section className="auth-panel">
            <div className="auth-header">
              <span className="eyebrow">Create Profile</span>
              <h1>Start your Nutrify journal</h1>
              <p>Complete your profile below in one quick step.</p>
            </div>

            {serverError && (
              <div className="alert alert-error" role="alert" style={{ marginBottom: 18 }}>
                {serverError}
              </div>
            )}

            {successMessage && (
              <div className="alert alert-success" role="status" style={{ marginBottom: 18 }}>
                {successMessage}
              </div>
            )}

            <form className="auth-form" onSubmit={handleSubmit} noValidate>
              <div className="field">
                <label className="field-label" htmlFor="reg-name">
                  Full name
                </label>
                <input
                  id="reg-name"
                  type="text"
                  autoComplete="name"
                  className={`input ${errors.name ? 'input-error' : ''}`}
                  placeholder="e.g. Maya Krishnan"
                  value={form.name}
                  onChange={(e) => updateField('name', e.target.value)}
                />
                {errors.name && <span className="field-error">{errors.name}</span>}
              </div>

              <div className="field">
                <label className="field-label" htmlFor="reg-email">
                  Email address
                </label>
                <input
                  id="reg-email"
                  type="email"
                  autoComplete="email"
                  className={`input ${errors.email ? 'input-error' : ''}`}
                  placeholder="you@example.com"
                  value={form.email}
                  onChange={(e) => updateField('email', e.target.value)}
                />
                {errors.email && <span className="field-error">{errors.email}</span>}
              </div>

              <div className="field">
                <label className="field-label" htmlFor="reg-password">
                  Password
                </label>
                <div className="password-wrap">
                  <input
                    id="reg-password"
                    type={showPassword ? 'text' : 'password'}
                    autoComplete="new-password"
                    className={`input ${errors.password ? 'input-error' : ''}`}
                    placeholder="At least 8 characters"
                    value={form.password}
                    onChange={(e) => updateField('password', e.target.value)}
                  />
                  <button
                    type="button"
                    className="password-toggle"
                    onClick={() => setShowPassword((prev) => !prev)}
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                  >
                    {showPassword ? 'Hide' : 'Show'}
                  </button>
                </div>
                {errors.password && <span className="field-error">{errors.password}</span>}
              </div>

              <div className="auth-grid-3">
                <div className="field">
                  <label className="field-label" htmlFor="reg-age">
                    Age (years)
                  </label>
                  <input
                    id="reg-age"
                    type="number"
                    min="16"
                    max="120"
                    className={`input tabular ${errors.age ? 'input-error' : ''}`}
                    placeholder="26"
                    value={form.age}
                    onChange={(e) => updateField('age', e.target.value)}
                  />
                  {errors.age && <span className="field-error">{errors.age}</span>}
                </div>

                <div className="field">
                  <label className="field-label" htmlFor="reg-height">
                    Height (cm)
                  </label>
                  <input
                    id="reg-height"
                    type="number"
                    min="50"
                    max="260"
                    step="0.5"
                    className={`input tabular ${errors.height ? 'input-error' : ''}`}
                    placeholder="170"
                    value={form.height}
                    onChange={(e) => updateField('height', e.target.value)}
                  />
                  {errors.height && <span className="field-error">{errors.height}</span>}
                </div>

                <div className="field">
                  <label className="field-label" htmlFor="reg-weight">
                    Weight (kg)
                  </label>
                  <input
                    id="reg-weight"
                    type="number"
                    min="20"
                    max="400"
                    step="0.1"
                    className={`input tabular ${errors.weight ? 'input-error' : ''}`}
                    placeholder="64"
                    value={form.weight}
                    onChange={(e) => updateField('weight', e.target.value)}
                  />
                  {errors.weight && <span className="field-error">{errors.weight}</span>}
                </div>
              </div>

              <button type="submit" className="btn btn-primary auth-submit" disabled={submitting}>
                {submitting ? (
                  <>
                    <span className="spinner spinner-sm" aria-hidden="true" />
                    Creating account…
                  </>
                ) : (
                  'Create account'
                )}
              </button>
            </form>

            <p className="auth-footer">
              Already have an account?{' '}
              <Link to="/login" className="auth-link">
                Sign in
              </Link>
            </p>
          </section>
        </div>
      </div>
    </main>
  );
}
