
import { useState } from 'react'
import axios from 'axios'
import {
  GraduationCap,
  BookOpen,
  Eye,
  EyeOff,
  ArrowRight,
  Sparkles,
  ShieldCheck,
} from 'lucide-react'
import './AuthPage.css'

const API_URL = 'http://localhost:5000/api/auth'

function AuthPage({ onLogin }) {
  const [mode, setMode] = useState('login')
  const [showPassword, setShowPassword] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')

  const [form, setForm] = useState({
    full_name: '',
    email: '',
    password: '',
    role: 'Student',
    grade_level: '',
    learning_goals: '',
    bio: '',
    hourly_rate: '',
    education_level: '',
  })

  const updateField = (event) => {
    setForm({
      ...form,
      [event.target.name]: event.target.value,
    })
  }

  const switchMode = (nextMode) => {
    setMode(nextMode)
    setError('')
    setSuccess('')
    setShowPassword(false)
  }

  const handleSubmit = async (event) => {
    event.preventDefault()
    setError('')
    setSuccess('')

    if (mode === 'register' && form.password.length < 8) {
      setError('Your password must contain at least 8 characters.')
      return
    }

    setLoading(true)

    try {
      if (mode === 'login') {
        const response = await axios.post(`${API_URL}/login`, {
          email: form.email,
          password: form.password,
        })

        if (response.data.success && response.data.token) {
          onLogin(response.data)
        } else {
          setError('Login was unsuccessful. Please try again.')
        }
      } else {
        const registrationData = {
          full_name: form.full_name,
          email: form.email,
          password: form.password,
          role: form.role,
          ...(form.role === 'Student'
            ? {
                grade_level: form.grade_level,
                learning_goals: form.learning_goals,
              }
            : {
                bio: form.bio,
                hourly_rate: form.hourly_rate
                  ? Number(form.hourly_rate)
                  : null,
                education_level: form.education_level,
              }),
        }

        const response = await axios.post(
          `${API_URL}/register`,
          registrationData,
        )

        if (response.data.success) {
          setSuccess('Your account was created successfully. You can now log in.')
          setForm((previous) => ({
            ...previous,
            password: '',
          }))
          setMode('login')
        } else {
          setError('Registration was unsuccessful. Please try again.')
        }
      }
    } catch (requestError) {
      setError(
        requestError.response?.data?.message ||
          'Unable to connect to the server. Please try again.',
      )
    } finally {
      setLoading(false)
    }
  }

  return (
    <main className="auth-page">
      <section className="auth-brand-panel">
        <div className="auth-brand">
          <div className="auth-brand-mark">I</div>
          <span>PeerTutor</span>
        </div>

        <div className="auth-brand-content">
          <div className="auth-eyebrow">
            <Sparkles size={15} />
            LEARNING AND COLLABORATION
          </div>

          <h1>Learn together.<br />Grow with purpose.</h1>

          <p>
            A learning space where students and tutors connect,
            share knowledge, and build better learning experiences.
          </p>

          <div className="auth-feature">
            <div className="auth-feature-icon">
              <GraduationCap size={21} />
            </div>
            <div>
              <strong>For every learner</strong>
              <span>Find support that fits your learning needs.</span>
            </div>
          </div>

          <div className="auth-feature">
            <div className="auth-feature-icon">
              <BookOpen size={21} />
            </div>
            <div>
              <strong>For every tutor</strong>
              <span>Share your knowledge and help others grow.</span>
            </div>
          </div>
        </div>

        <div className="auth-brand-footer">
          <ShieldCheck size={15} />
          A dedicated learning workspace
        </div>
      </section>

      <section className="auth-form-panel">
        <div className="auth-form-container">
          <div className="auth-mobile-brand">
            <div className="auth-brand-mark">I</div>
            <span>PeerTutor</span>
          </div>

          <div className="auth-heading">
            <span className="auth-form-kicker">
              {mode === 'login' ? 'WELCOME BACK' : 'JOIN THE COMMUNITY'}
            </span>

            <h2>
              {mode === 'login' ? 'Sign in to PeerTutor' : 'Create your account'}
            </h2>

            <p>
              {mode === 'login'
                ? 'Enter your account details to continue.'
                : 'Fill in your information to get started.'}
            </p>
          </div>

          <div className="auth-tabs">
            <button
              type="button"
              className={mode === 'login' ? 'selected' : ''}
              onClick={() => switchMode('login')}
            >
              Sign in
            </button>

            <button
              type="button"
              className={mode === 'register' ? 'selected' : ''}
              onClick={() => switchMode('register')}
            >
              Register
            </button>
          </div>

          {error && (
            <div className="auth-alert error" role="alert">
              {error}
            </div>
          )}

          {success && (
            <div className="auth-alert success" role="status">
              {success}
            </div>
          )}

          <form className="auth-form" onSubmit={handleSubmit}>
            {mode === 'register' && (
              <>
                <label>
                  Full name
                  <input
                    name="full_name"
                    type="text"
                    placeholder="Enter your full name"
                    value={form.full_name}
                    onChange={updateField}
                    maxLength={100}
                    required
                  />
                </label>

                <label>
                  Account type
                  <select
                    name="role"
                    value={form.role}
                    onChange={updateField}
                    required
                  >
                    <option value="Student">Student</option>
                    <option value="Tutor">Tutor</option>
                  </select>
                </label>

                {form.role === 'Student' ? (
                  <>
                    <label>
                      Grade level
                      <input
                        name="grade_level"
                        type="text"
                        placeholder="e.g. College - 3rd Year"
                        value={form.grade_level}
                        onChange={updateField}
                      />
                    </label>

                    <label>
                      Learning goals
                      <textarea
                        name="learning_goals"
                        placeholder="What would you like to learn?"
                        value={form.learning_goals}
                        onChange={updateField}
                        rows={3}
                      />
                    </label>
                  </>
                ) : (
                  <>
                    <label>
                      Education level
                      <input
                        name="education_level"
                        type="text"
                        placeholder="e.g. Bachelor's Degree"
                        value={form.education_level}
                        onChange={updateField}
                      />
                    </label>

                    <label>
                      Hourly rate
                      <input
                        name="hourly_rate"
                        type="number"
                        min="0"
                        step="0.01"
                        placeholder="Enter your hourly rate"
                        value={form.hourly_rate}
                        onChange={updateField}
                      />
                    </label>

                    <label>
                      Tutor introduction
                      <textarea
                        name="bio"
                        placeholder="Tell students about yourself"
                        value={form.bio}
                        onChange={updateField}
                        rows={3}
                      />
                    </label>
                  </>
                )}
              </>
            )}

            <label>
              Email address
              <input
                name="email"
                type="email"
                placeholder="you@example.com"
                value={form.email}
                onChange={updateField}
                autoComplete="email"
                required
              />
            </label>

            <label>
              Password
              <div className="auth-password-field">
                <input
                  name="password"
                  type={showPassword ? 'text' : 'password'}
                  placeholder="Enter your password"
                  value={form.password}
                  onChange={updateField}
                  autoComplete={
                    mode === 'login' ? 'current-password' : 'new-password'
                  }
                  required
                  minLength={mode === 'register' ? 8 : undefined}
                />

                <button
                  type="button"
                  className="auth-password-toggle"
                  onClick={() => setShowPassword(!showPassword)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                >
                  {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>

              {mode === 'register' && (
                <span className="auth-field-hint">
                  Use at least 8 characters.
                </span>
              )}
            </label>

            <button
              type="submit"
              className="auth-submit-button"
              disabled={loading}
            >
              {loading
                ? 'Please wait...'
                : mode === 'login'
                  ? 'Sign in'
                  : 'Create account'}

              {!loading && <ArrowRight size={18} />}
            </button>
          </form>

          <p className="auth-bottom-text">
            {mode === 'login'
              ? "Don't have an account? "
              : 'Already have an account? '}

            <button
              type="button"
              onClick={() => switchMode(mode === 'login' ? 'register' : 'login')}
            >
              {mode === 'login' ? 'Create one' : 'Sign in'}
            </button>
          </p>

          <div className="auth-privacy-note">
            Your account information is handled through the PeerTutor server.
          </div>
        </div>
      </section>
    </main>
  )
}

export default AuthPage
