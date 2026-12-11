
import { useCallback, useEffect, useMemo, useState } from 'react'
import axios from 'axios'
import {
  LayoutDashboard,
  GraduationCap,
  Users,
  CalendarDays,
  BookOpen,
  Lightbulb,
  MessageSquare,
  ClipboardList,
  UserRound,
  Search,
  Bell,
  Menu,
  X,
  LogOut,
  RefreshCw,
  Plus,
  ArrowUpRight,
  Clock3,
  CheckCircle2,
  AlertCircle,
  Star,
  ChevronRight,
  PanelLeftClose,
  ShieldCheck,
} from 'lucide-react'
import AuthPage from './AuthPage.jsx'
import './App.css'

const API = 'http://localhost:5000/api'

const api = axios.create({
  baseURL: API,
})

const navigation = {
  Student: [
    { id: 'overview', label: 'Overview', icon: LayoutDashboard },
    { id: 'tutors', label: 'Find Tutors', icon: Users },
    { id: 'sessions', label: 'My Sessions', icon: CalendarDays },
    { id: 'subjects', label: 'Subjects', icon: BookOpen },
    { id: 'recommendations', label: 'Recommendations', icon: Lightbulb },
    { id: 'feedback', label: 'Feedback', icon: MessageSquare },
    { id: 'notes', label: 'Session Notes', icon: ClipboardList },
    { id: 'profile', label: 'My Profile', icon: UserRound },
  ],
  Tutor: [
    { id: 'overview', label: 'Overview', icon: LayoutDashboard },
    { id: 'sessions', label: 'My Sessions', icon: CalendarDays },
    { id: 'notes', label: 'Session Notes', icon: ClipboardList },
    { id: 'feedback', label: 'Feedback', icon: MessageSquare },
    { id: 'profile', label: 'My Profile', icon: UserRound },
  ],
  Admin: [
    { id: 'overview', label: 'Overview', icon: LayoutDashboard },
    { id: 'tutors', label: 'Tutors', icon: Users },
    { id: 'sessions', label: 'Sessions', icon: CalendarDays },
    { id: 'subjects', label: 'Subjects', icon: BookOpen },
    { id: 'recommendations', label: 'Recommendations', icon: Lightbulb },
    { id: 'feedback', label: 'Feedback', icon: MessageSquare },
    { id: 'notes', label: 'Session Notes', icon: ClipboardList },
    { id: 'profile', label: 'My Profile', icon: UserRound },
  ],
}

const moduleInfo = {
  overview: {
    title: 'Overview',
    description: 'Here is what is happening in your learning workspace.',
  },
  tutors: {
    title: 'Tutors',
    description: 'Discover tutors and manage tutor information.',
  },
  sessions: {
    title: 'Sessions',
    description: 'View and manage your tutoring sessions.',
  },
  subjects: {
    title: 'Subjects',
    description: 'Explore the subjects available on InnovIT.',
  },
  recommendations: {
    title: 'Recommendations',
    description: 'View tutor recommendations and suggested matches.',
  },
  feedback: {
    title: 'Feedback',
    description: 'Read and manage feedback from learning sessions.',
  },
  notes: {
    title: 'Session Notes',
    description: 'Review learning progress and session notes.',
  },
  profile: {
    title: 'My Profile',
    description: 'Manage your personal and account information.',
  },
}

function getSavedAuth() {
  try {
    const token = localStorage.getItem('innovit_token')
    const user = JSON.parse(localStorage.getItem('innovit_user') || 'null')

    if (!token || !user) return null

    api.defaults.headers.common.Authorization = `Bearer ${token}`

    return { token, user }
  } catch {
    return null
  }
}

function formatDate(value) {
  if (!value) return '—'

  const date = new Date(value)

  if (Number.isNaN(date.getTime())) return value

  return date.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  })
}

function formatTime(value) {
  if (!value) return '—'

  return String(value).slice(0, 5)
}

function Status({ value }) {
  const status = String(value || 'Unknown')
  const className = status.toLowerCase().replace(/[^a-z]+/g, '-')

  return <span className={`status status-${className}`}>{status}</span>
}

function EmptyState({ title, description }) {
  return (
    <div className="empty-state">
      <div className="empty-state-icon">
        <BookOpen size={25} />
      </div>
      <h3>{title}</h3>
      <p>{description}</p>
    </div>
  )
}

function App() {
  const [authData, setAuthData] = useState(getSavedAuth)
  const [activePage, setActivePage] = useState('overview')
  const [collapsed, setCollapsed] = useState(false)
  const [mobileMenu, setMobileMenu] = useState(false)
  const [search, setSearch] = useState('')
  const [data, setData] = useState({})
  const [profile, setProfile] = useState(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')
  const [modal, setModal] = useState(null)
  const [form, setForm] = useState({})
  const [saving, setSaving] = useState(false)
  const [refreshKey, setRefreshKey] = useState(0)

  const user = authData?.user
  const role = user?.role || ''
  const navItems = navigation[role] || []

  const request = useCallback(async (url) => {
    const response = await api.get(url)
    return response.data
  }, [])

  const loadData = useCallback(async () => {
    if (!authData?.token || !user) return

    setLoading(true)
    setError('')

    const requests = {
      profile: '/users/me',
      subjects: '/subjects',
      sessions: '/sessions',
      feedback: '/feedback',
      notes: '/session-notes',
    }

    if (role === 'Student') {
      requests.tutors = '/tutors/verified'
      requests.recommendations = '/recommendations/my-recommendations'
    }

    if (role === 'Tutor') {
      requests.tutors = '/tutors/verified'
    }

    if (role === 'Admin') {
      requests.tutors = '/tutors'
      requests.recommendations = '/recommendations'
    }

    const results = await Promise.allSettled(
      Object.entries(requests).map(async ([key, url]) => [
        key,
        await request(url),
      ]),
    )

    const nextData = {}
    const failed = []

    results.forEach((result, index) => {
      const key = Object.keys(requests)[index]

      if (result.status === 'fulfilled') {
        const [resultKey, response] = result.value
        nextData[resultKey] = response

        if (resultKey === 'profile') {
          setProfile({
            user: response.user,
            profile: response.profile,
          })
        }
      } else {
        nextData[key] = null
        failed.push(key)
      }
    })

    setData(nextData)

    if (failed.length) {
      setError(
        `Some information could not be loaded: ${failed.join(', ')}. You can refresh to try again.`,
      )
    }

    setLoading(false)
  }, [authData, user, role, request])

  useEffect(() => {
    if (authData?.token) {
      loadData()
    }
  }, [authData, loadData, refreshKey])

  useEffect(() => {
    if (!notice) return undefined

    const timeout = window.setTimeout(() => setNotice(''), 3500)
    return () => window.clearTimeout(timeout)
  }, [notice])

  const handleLogin = (result) => {
    const token = result?.token
    const loggedUser = result?.user

    if (!token || !loggedUser) return

    localStorage.setItem('innovit_token', token)
    localStorage.setItem('innovit_user', JSON.stringify(loggedUser))

    api.defaults.headers.common.Authorization = `Bearer ${token}`

    setAuthData({ token, user: loggedUser })
    setActivePage('overview')
  }

  const handleLogout = () => {
    localStorage.removeItem('innovit_token')
    localStorage.removeItem('innovit_user')
    delete api.defaults.headers.common.Authorization

    setAuthData(null)
    setData({})
    setProfile(null)
    setActivePage('overview')
    setModal(null)
  }

  const openModal = (type, record = null) => {
    setForm(record ? { ...record } : {})
    setModal({ type, record })
  }

  const updateForm = (event) => {
    const { name, value } = event.target
    setForm((previous) => ({ ...previous, [name]: value }))
  }

  const submitAction = async (event) => {
    event.preventDefault()
    if (!modal) return

    setSaving(true)
    setError('')

    try {
      const { type, record } = modal

      if (type === 'booking') {
        await api.post('/sessions', {
          tutor_id: Number(form.tutor_id),
          subject_id: Number(form.subject_id),
          session_date: form.session_date,
          start_time: form.start_time,
          end_time: form.end_time,
          meeting_type: form.meeting_type || 'Online',
        })
      }

      if (type === 'feedback') {
        await api.post('/feedback', {
          session_id: Number(form.session_id),
          rating: Number(form.rating),
          review_comment: form.review_comment || null,
        })
      }

      if (type === 'note') {
        await api.post('/session-notes', {
          session_id: Number(form.session_id),
          subject_difficulty: form.subject_difficulty || null,
          learning_progress: form.learning_progress || null,
          study_notes: form.study_notes || null,
        })
      }

      if (type === 'tutor-status') {
        await api.put(`/tutors/${record.tutor_id}`, {
          verification_status: form.verification_status,
        })
      }

      if (type === 'recommendation') {
        await api.post('/recommendations', {
          student_id: Number(form.student_id),
          tutor_id: Number(form.tutor_id),
          subject_id: Number(form.subject_id),
          match_score: form.match_score ? Number(form.match_score) : null,
          reason: form.reason || null,
        })
      }

      if (type === 'profile') {
        const payload = {
          full_name: form.full_name,
          profile_picture: form.profile_picture || null,
        }

        if (role === 'Student') {
          payload.grade_level = form.grade_level || null
          payload.learning_goals = form.learning_goals || null
        }

        if (role === 'Tutor') {
          payload.bio = form.bio || null
          payload.hourly_rate = form.hourly_rate || null
          payload.education_level = form.education_level || null
        }

        await api.put('/users/me', payload)

        const updatedUser = { ...user, full_name: form.full_name }
        localStorage.setItem('innovit_user', JSON.stringify(updatedUser))
        setAuthData((previous) => ({ ...previous, user: updatedUser }))
      }

      setModal(null)
      setNotice('Changes saved successfully.')
      setRefreshKey((previous) => previous + 1)
    } catch (err) {
      setError(
        err.response?.data?.message ||
          'Something went wrong. Please check your information and try again.',
      )
    } finally {
      setSaving(false)
    }
  }

  const updateSession = async (sessionId, status) => {
    try {
      await api.patch(`/sessions/${sessionId}/status`, { status })
      setNotice(`Session ${status.toLowerCase()} successfully.`)
      setRefreshKey((previous) => previous + 1)
    } catch (err) {
      setError(err.response?.data?.message || 'Unable to update session.')
    }
  }

  const deleteFeedback = async (feedbackId) => {
    if (!window.confirm('Are you sure you want to delete this feedback?')) {
      return
    }

    try {
      await api.delete(`/feedback/${feedbackId}`)
      setNotice('Feedback deleted successfully.')
      setRefreshKey((previous) => previous + 1)
    } catch (err) {
      setError(err.response?.data?.message || 'Unable to delete feedback.')
    }
  }

  const deleteNote = async (noteId) => {
    if (!window.confirm('Are you sure you want to delete this session note?')) {
      return
    }

    try {
      await api.delete(`/session-notes/${noteId}`)
      setNotice('Session note deleted successfully.')
      setRefreshKey((previous) => previous + 1)
    } catch (err) {
      setError(err.response?.data?.message || 'Unable to delete session note.')
    }
  }

  const sessions = data.sessions?.sessions || []
  const tutors = data.tutors?.tutors || []
  const subjects = data.subjects?.subjects || []
  const recommendations = data.recommendations?.recommendations || []
  const feedback = data.feedback?.feedback || []
  const notes = data.notes?.notes || []

  const filteredTutors = useMemo(() => {
    return tutors.filter((tutor) => {
      const text = `${tutor.full_name || ''} ${tutor.bio || ''} ${tutor.education_level || ''}`
      return text.toLowerCase().includes(search.toLowerCase())
    })
  }, [tutors, search])

  const filteredSubjects = useMemo(() => {
    return subjects.filter((subject) =>
      `${subject.subject_name || ''} ${subject.description || ''}`
        .toLowerCase()
        .includes(search.toLowerCase()),
    )
  }, [subjects, search])

  const filteredSessions = useMemo(() => {
    return sessions.filter((session) =>
      `${session.student_name || ''} ${session.tutor_name || ''} ${session.subject_name || ''} ${session.status || ''}`
        .toLowerCase()
        .includes(search.toLowerCase()),
    )
  }, [sessions, search])

  if (!authData) {
    return <AuthPage onLogin={handleLogin} />
  }

  const page = moduleInfo[activePage] || moduleInfo.overview

  const stats = [
    {
      label: 'My Sessions',
      value: sessions.length,
      icon: CalendarDays,
      color: 'blue',
    },
    {
      label: 'Available Tutors',
      value: tutors.length,
      icon: Users,
      color: 'purple',
    },
    {
      label: 'Subjects',
      value: subjects.length,
      icon: BookOpen,
      color: 'green',
    },
    {
      label: 'Feedback',
      value: feedback.length,
      icon: MessageSquare,
      color: 'orange',
    },
  ]

  const adminStats = [
    {
      label: 'Total Tutors',
      value: tutors.length,
      icon: Users,
      color: 'purple',
    },
    {
      label: 'Total Sessions',
      value: sessions.length,
      icon: CalendarDays,
      color: 'blue',
    },
    {
      label: 'Subjects',
      value: subjects.length,
      icon: BookOpen,
      color: 'green',
    },
    {
      label: 'Feedback Entries',
      value: feedback.length,
      icon: MessageSquare,
      color: 'orange',
    },
  ]

  const renderOverview = () => (
    <>
      <section className="welcome-section">
        <div>
          <span className="eyebrow">YOUR LEARNING WORKSPACE</span>
          <h1>Welcome back, {user.full_name?.split(' ')[0] || 'there'}!</h1>
          <p>
            {role === 'Student'
              ? 'Keep learning, discover tutors, and track your progress.'
              : role === 'Tutor'
                ? 'Manage your sessions and support your students.'
                : 'Here is an overview of your InnovIT platform.'}
          </p>
        </div>
        <div className="welcome-mark">
          <GraduationCap size={42} />
        </div>
      </section>

      <section className="stats-grid">
        {(role === 'Admin' ? adminStats : stats).map((stat) => {
          const Icon = stat.icon
          return (
            <article className="stat-card" key={stat.label}>
              <div className={`stat-icon ${stat.color}`}>
                <Icon size={21} />
              </div>
              <div>
                <p>{stat.label}</p>
                <h2>{stat.value}</h2>
              </div>
              <ArrowUpRight className="stat-arrow" size={18} />
            </article>
          )
        })}
      </section>

      <section className="content-grid">
        <article className="panel recent-panel">
          <div className="panel-heading">
            <div>
              <h2>Recent Sessions</h2>
              <p>Your latest tutoring activity</p>
            </div>
            <button className="text-button" onClick={() => setActivePage('sessions')}>
              View all <ChevronRight size={16} />
            </button>
          </div>

          {sessions.length ? (
            <div className="recent-list">
              {sessions.slice(0, 5).map((session) => (
                <div className="recent-item" key={session.session_id}>
                  <div className="recent-icon">
                    <CalendarDays size={19} />
                  </div>
                  <div className="recent-copy">
                    <strong>{session.subject_name || 'Tutoring session'}</strong>
                    <span>
                      {role === 'Student'
                        ? `Tutor: ${session.tutor_name || '—'}`
                        : `Student: ${session.student_name || '—'}`}
                    </span>
                    <small>{formatDate(session.session_date)}</small>
                  </div>
                  <Status value={session.status} />
                </div>
              ))}
            </div>
          ) : (
            <EmptyState
              title="No sessions yet"
              description="Your session activity will appear here."
            />
          )}
        </article>

        <article className="panel quick-panel">
          <div className="panel-heading">
            <div>
              <h2>Quick Actions</h2>
              <p>Go directly to what you need</p>
            </div>
          </div>

          <div className="quick-actions">
            {role === 'Student' && (
              <button onClick={() => setActivePage('tutors')}>
                <Users size={19} /> Find a tutor <ChevronRight size={16} />
              </button>
            )}
            {role === 'Student' && (
              <button onClick={() => openModal('booking')}>
                <Plus size={19} /> Book a session <ChevronRight size={16} />
              </button>
            )}
            {role === 'Tutor' && (
              <button onClick={() => setActivePage('sessions')}>
                <CalendarDays size={19} /> View my sessions <ChevronRight size={16} />
              </button>
            )}
            {role === 'Tutor' && (
              <button onClick={() => openModal('note')}>
                <Plus size={19} /> Write session note <ChevronRight size={16} />
              </button>
            )}
            {role === 'Admin' && (
              <button onClick={() => setActivePage('tutors')}>
                <ShieldCheck size={19} /> Review tutors <ChevronRight size={16} />
              </button>
            )}
            {role === 'Admin' && (
              <button onClick={() => openModal('recommendation')}>
                <Plus size={19} /> Create recommendation <ChevronRight size={16} />
              </button>
            )}
            <button onClick={() => setActivePage('profile')}>
              <UserRound size={19} /> My profile <ChevronRight size={16} />
            </button>
          </div>
        </article>
      </section>
    </>
  )

  const renderTutors = () => (
    <>
      <div className="module-toolbar">
        <div className="toolbar-search">
          <Search size={17} />
          <input
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Search tutors..."
          />
        </div>
        {role === 'Student' && (
          <button className="primary-button" onClick={() => openModal('booking')}>
            <Plus size={17} /> Book a session
          </button>
        )}
      </div>

      {filteredTutors.length ? (
        <div className="tutor-grid">
          {filteredTutors.map((tutor) => (
            <article className="tutor-card" key={tutor.tutor_id}>
              <div className="tutor-card-top">
                <div className="tutor-avatar">
                  {(tutor.full_name || 'T').charAt(0).toUpperCase()}
                </div>
                {role === 'Admin' && <Status value={tutor.verification_status} />}
              </div>
              <h3>{tutor.full_name || 'Tutor'}</h3>
              <p className="tutor-education">{tutor.education_level || 'Education not specified'}</p>
              <p className="tutor-bio">{tutor.bio || 'No biography provided yet.'}</p>
              <div className="tutor-card-bottom">
                <strong>
                  {tutor.hourly_rate != null
                    ? `₱${Number(tutor.hourly_rate).toLocaleString()} / hr`
                    : 'Rate not set'}
                </strong>
                {role === 'Student' && (
                  <button
                    className="small-button"
                    onClick={() => openModal('booking', { tutor_id: tutor.tutor_id })}
                  >
                    Book <ArrowUpRight size={15} />
                  </button>
                )}
                {role === 'Admin' && (
                  <button
                    className="small-button"
                    onClick={() => openModal('tutor-status', tutor)}
                  >
                    Update status
                  </button>
                )}
              </div>
            </article>
          ))}
        </div>
      ) : (
        <EmptyState
          title="No tutors found"
          description="There are no matching tutor records to display."
        />
      )}
    </>
  )

  const renderSessions = () => (
    <>
      <div className="module-toolbar">
        <div className="toolbar-search">
          <Search size={17} />
          <input
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Search sessions..."
          />
        </div>
        {role === 'Student' && (
          <button className="primary-button" onClick={() => openModal('booking')}>
            <Plus size={17} /> Book session
          </button>
        )}
      </div>

      {filteredSessions.length ? (
        <div className="table-wrapper">
          <table>
            <thead>
              <tr>
                <th>Subject</th>
                {role !== 'Student' && <th>Student</th>}
                {role !== 'Tutor' && <th>Tutor</th>}
                <th>Date</th>
                <th>Time</th>
                <th>Meeting</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredSessions.map((session) => (
                <tr key={session.session_id}>
                  <td><strong>{session.subject_name || '—'}</strong></td>
                  {role !== 'Student' && <td>{session.student_name || '—'}</td>}
                  {role !== 'Tutor' && <td>{session.tutor_name || '—'}</td>}
                  <td>{formatDate(session.session_date)}</td>
                  <td>{formatTime(session.start_time)} – {formatTime(session.end_time)}</td>
                  <td>{session.meeting_type || '—'}</td>
                  <td><Status value={session.status} /></td>
                  <td>
                    <div className="table-actions">
                      {role === 'Student' && session.status === 'Completed' &&
                        !feedback.some((item) => item.session_id === session.session_id) && (
                          <button className="table-action" onClick={() => openModal('feedback', session)}>
                            Review
                          </button>
                        )}
                      {role === 'Student' && ['Pending', 'Confirmed'].includes(session.status) && (
                        <button
                          className="table-action danger-text"
                          onClick={() => updateSession(session.session_id, 'Cancelled')}
                        >
                          Cancel
                        </button>
                      )}
                      {role === 'Tutor' && session.status === 'Pending' && (
                        <button
                          className="table-action"
                          onClick={() => updateSession(session.session_id, 'Confirmed')}
                        >
                          Confirm
                        </button>
                      )}
                      {role === 'Tutor' && ['Pending', 'Confirmed'].includes(session.status) && (
                        <button
                          className="table-action"
                          onClick={() => updateSession(session.session_id, 'Completed')}
                        >
                          Complete
                        </button>
                      )}
                      {role === 'Tutor' && (
                        <button className="table-action" onClick={() => openModal('note', session)}>
                          Add note
                        </button>
                      )}
                      {role === 'Admin' && (
                        <select
                          className="status-select"
                          value={session.status}
                          onChange={(event) => updateSession(session.session_id, event.target.value)}
                        >
                          {['Pending', 'Confirmed', 'Completed', 'Cancelled'].map((status) => (
                            <option key={status} value={status}>{status}</option>
                          ))}
                        </select>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <EmptyState
          title="No sessions found"
          description="Sessions will appear here when they are available."
        />
      )}
    </>
  )

  const renderSubjects = () => (
    <div className="subject-grid">
      {filteredSubjects.map((subject) => (
        <article className="subject-card" key={subject.subject_id}>
          <div className="subject-icon"><BookOpen size={23} /></div>
          <h3>{subject.subject_name}</h3>
          <p>{subject.description || 'Explore this subject with a tutor.'}</p>
        </article>
      ))}
      {!filteredSubjects.length && (
        <EmptyState
          title="No subjects found"
          description="There are no subjects matching your search."
        />
      )}
    </div>
  )

  const renderRecommendations = () => (
    <>
      {role === 'Admin' && (
        <div className="module-toolbar">
          <span className="toolbar-description">Manage student and tutor matches.</span>
          <button className="primary-button" onClick={() => openModal('recommendation')}>
            <Plus size={17} /> Add recommendation
          </button>
        </div>
      )}

      {recommendations.length ? (
        <div className="recommendation-grid">
          {recommendations.map((item) => (
            <article className="recommendation-card" key={item.recommendation_id}>
              <div className="recommendation-icon"><Lightbulb size={22} /></div>
              <div className="recommendation-content">
                <span className="eyebrow">TUTOR MATCH</span>
                <h3>{item.tutor_name || `Tutor #${item.tutor_id}`}</h3>
                <p>{item.subject_name || `Subject #${item.subject_id}`}</p>
                {role === 'Admin' && <small>Student: {item.student_name || item.student_id}</small>}
                {item.match_score != null && (
                  <div className="match-score">{Number(item.match_score)}% match</div>
                )}
                <p className="recommendation-reason">
                  {item.reason || 'A tutor recommendation for your learning needs.'}
                </p>
              </div>
            </article>
          ))}
        </div>
      ) : (
        <EmptyState
          title="No recommendations yet"
          description="Recommendations will appear here when they are available."
        />
      )}
    </>
  )

  const renderFeedback = () => (
    feedback.length ? (
      <div className="feedback-list">
        {feedback.map((item) => (
          <article className="feedback-card" key={item.feedback_id}>
            <div className="feedback-top">
              <div>
                <h3>{item.student_name || 'Student feedback'}</h3>
                <p>{item.subject_name || `Session #${item.session_id}`}</p>
              </div>
              <div className="rating">
                <Star size={16} fill="currentColor" />
                {item.rating}/5
              </div>
            </div>
            <p className="feedback-comment">
              {item.review_comment || 'No written comment was provided.'}
            </p>
            <div className="feedback-bottom">
              <span>{formatDate(item.created_at || item.session_date)}</span>
              {role !== 'Tutor' && (
                <button
                  className="table-action danger-text"
                  onClick={() => deleteFeedback(item.feedback_id)}
                >
                  Delete
                </button>
              )}
            </div>
          </article>
        ))}
      </div>
    ) : (
      <EmptyState
        title="No feedback yet"
        description="Feedback entries will appear here after they are submitted."
      />
    )
  )

  const renderNotes = () => (
    notes.length ? (
      <div className="notes-grid">
        {notes.map((note) => (
          <article className="note-card" key={note.note_id}>
            <div className="note-card-heading">
              <div className="subject-icon"><ClipboardList size={21} /></div>
              <div>
                <h3>{note.subject_name || `Session #${note.session_id}`}</h3>
                <p>{formatDate(note.session_date)}</p>
              </div>
            </div>
            {role !== 'Student' && note.student_name && (
              <p className="note-student">Student: {note.student_name}</p>
            )}
            <div className="note-section">
              <span>Subject difficulty</span>
              <p>{note.subject_difficulty || 'Not specified'}</p>
            </div>
            <div className="note-section">
              <span>Learning progress</span>
              <p>{note.learning_progress || 'Not specified'}</p>
            </div>
            <div className="note-section">
              <span>Study notes</span>
              <p>{note.study_notes || 'No additional notes.'}</p>
            </div>
            {role !== 'Student' && (
              <div className="note-actions">
                <button className="table-action danger-text" onClick={() => deleteNote(note.note_id)}>
                  Delete note
                </button>
              </div>
            )}
          </article>
        ))}
      </div>
    ) : (
      <EmptyState
        title="No session notes"
        description="Session notes will appear here when they are created."
      />
    )
  )

  const renderProfile = () => {
    const currentUser = profile?.user || user
    const currentProfile = profile?.profile || {}

    return (
      <div className="profile-layout">
        <article className="profile-card">
          <div className="profile-avatar-large">
            {(currentUser?.full_name || 'U').charAt(0).toUpperCase()}
          </div>
          <h2>{currentUser?.full_name}</h2>
          <p>{currentUser?.email}</p>
          <Status value={role} />
          <div className="profile-detail">
            <span>Account ID</span>
            <strong>{currentUser?.user_id || '—'}</strong>
          </div>
          <div className="profile-detail">
            <span>Account role</span>
            <strong>{role}</strong>
          </div>
          {role === 'Tutor' && (
            <div className="profile-detail">
              <span>Verification</span>
              <Status value={currentProfile.verification_status} />
            </div>
          )}
        </article>

        <article className="panel profile-information">
          <div className="panel-heading">
            <div>
              <h2>Personal Information</h2>
              <p>Keep your account details up to date.</p>
            </div>
            <button
              className="primary-button"
              onClick={() => openModal('profile', {
                ...currentUser,
                ...currentProfile,
              })}
            >
              Edit profile
            </button>
          </div>
          <div className="profile-detail">
            <span>Full name</span>
            <strong>{currentUser?.full_name || '—'}</strong>
          </div>
          <div className="profile-detail">
            <span>Email address</span>
            <strong>{currentUser?.email || '—'}</strong>
          </div>
          {role === 'Student' && (
            <>
              <div className="profile-detail">
                <span>Grade level</span>
                <strong>{currentProfile.grade_level || 'Not specified'}</strong>
              </div>
              <div className="profile-detail">
                <span>Learning goals</span>
                <strong>{currentProfile.learning_goals || 'Not specified'}</strong>
              </div>
            </>
          )}
          {role === 'Tutor' && (
            <>
              <div className="profile-detail">
                <span>Education level</span>
                <strong>{currentProfile.education_level || 'Not specified'}</strong>
              </div>
              <div className="profile-detail">
                <span>Hourly rate</span>
                <strong>
                  {currentProfile.hourly_rate != null
                    ? `₱${currentProfile.hourly_rate}`
                    : 'Not specified'}
                </strong>
              </div>
              <div className="profile-detail">
                <span>Biography</span>
                <strong>{currentProfile.bio || 'Not specified'}</strong>
              </div>
            </>
          )}
        </article>
      </div>
    )
  }

  const renderPage = () => {
    switch (activePage) {
      case 'overview': return renderOverview()
      case 'tutors': return renderTutors()
      case 'sessions': return renderSessions()
      case 'subjects': return renderSubjects()
      case 'recommendations': return renderRecommendations()
      case 'feedback': return renderFeedback()
      case 'notes': return renderNotes()
      case 'profile': return renderProfile()
      default: return renderOverview()
    }
  }

  const renderModalFields = () => {
    switch (modal?.type) {
      case 'booking':
        return (
          <>
            <label>
              Tutor
              <select name="tutor_id" value={form.tutor_id || ''} onChange={updateForm} required>
                <option value="">Select a tutor</option>
                {tutors.map((tutor) => (
                  <option key={tutor.tutor_id} value={tutor.tutor_id}>
                    {tutor.full_name}
                  </option>
                ))}
              </select>
            </label>
            <label>
              Subject
              <select name="subject_id" value={form.subject_id || ''} onChange={updateForm} required>
                <option value="">Select a subject</option>
                {subjects.map((subject) => (
                  <option key={subject.subject_id} value={subject.subject_id}>
                    {subject.subject_name}
                  </option>
                ))}
              </select>
            </label>
            <label>
              Session date
              <input type="date" name="session_date" value={form.session_date || ''} onChange={updateForm} min={new Date().toISOString().split('T')[0]} required />
            </label>
            <div className="form-row">
              <label>
                Start time
                <input type="time" name="start_time" value={form.start_time || ''} onChange={updateForm} required />
              </label>
              <label>
                End time
                <input type="time" name="end_time" value={form.end_time || ''} onChange={updateForm} required />
              </label>
            </div>
            <label>
              Meeting type
              <select name="meeting_type" value={form.meeting_type || 'Online'} onChange={updateForm}>
                <option value="Online">Online</option>
                <option value="In-Person">In-Person</option>
              </select>
            </label>
          </>
        )

      case 'feedback':
        return (
          <>
            <label>
              Session
              <input value={`${form.subject_name || 'Session'} — ${formatDate(form.session_date)}`} disabled />
              <input type="hidden" name="session_id" value={form.session_id || ''} />
            </label>
            <label>
              Rating
              <select name="rating" value={form.rating || '5'} onChange={updateForm} required>
                {[5, 4, 3, 2, 1].map((rating) => (
                  <option key={rating} value={rating}>{rating} / 5 stars</option>
                ))}
              </select>
            </label>
            <label>
              Review
              <textarea name="review_comment" value={form.review_comment || ''} onChange={updateForm} placeholder="Share your experience..." rows="4" />
            </label>
          </>
        )

      case 'note':
        return (
          <>
            <label>
              Session
              <select name="session_id" value={form.session_id || ''} onChange={updateForm} required>
                <option value="">Select a session</option>
                {sessions.filter((session) => role === 'Tutor' ? session.status !== 'Cancelled' : true).map((session) => (
                  <option key={session.session_id} value={session.session_id}>
                    #{session.session_id} — {session.subject_name || 'Session'} ({formatDate(session.session_date)})
                  </option>
                ))}
              </select>
            </label>
            <label>
              Subject difficulty
              <textarea name="subject_difficulty" value={form.subject_difficulty || ''} onChange={updateForm} rows="2" placeholder="What topics were difficult?" />
            </label>
            <label>
              Learning progress
              <textarea name="learning_progress" value={form.learning_progress || ''} onChange={updateForm} rows="2" placeholder="Describe the student's progress..." />
            </label>
            <label>
              Study notes
              <textarea name="study_notes" value={form.study_notes || ''} onChange={updateForm} rows="3" placeholder="Additional study notes..." />
            </label>
          </>
        )

      case 'tutor-status':
        return (
          <>
            <p className="modal-description">
              Update the verification status for {form.full_name || 'this tutor'}.
            </p>
            <label>
              Verification status
              <select name="verification_status" value={form.verification_status || 'Pending'} onChange={updateForm}>
                <option value="Pending">Pending</option>
                <option value="Verified">Verified</option>
                <option value="Rejected">Rejected</option>
              </select>
            </label>
          </>
        )

      case 'recommendation':
        return (
          <>
            <label>
              Student ID
              <input type="number" name="student_id" value={form.student_id || ''} onChange={updateForm} required min="1" />
            </label>
            <label>
              Tutor ID
              <select name="tutor_id" value={form.tutor_id || ''} onChange={updateForm} required>
                <option value="">Select a tutor</option>
                {tutors.map((tutor) => (
                  <option key={tutor.tutor_id} value={tutor.tutor_id}>
                    {tutor.full_name} (ID: {tutor.tutor_id})
                  </option>
                ))}
              </select>
            </label>
            <label>
              Subject
              <select name="subject_id" value={form.subject_id || ''} onChange={updateForm} required>
                <option value="">Select a subject</option>
                {subjects.map((subject) => (
                  <option key={subject.subject_id} value={subject.subject_id}>
                    {subject.subject_name}
                  </option>
                ))}
              </select>
            </label>
            <label>
              Match score
              <input type="number" name="match_score" value={form.match_score || ''} onChange={updateForm} min="0" max="100" />
            </label>
            <label>
              Recommendation reason
              <textarea name="reason" value={form.reason || ''} onChange={updateForm} rows="3" />
            </label>
          </>
        )

      case 'profile':
        return (
          <>
            <label>
              Full name
              <input name="full_name" value={form.full_name || ''} onChange={updateForm} required maxLength="100" />
            </label>
            <label>
              Profile picture path
              <input name="profile_picture" value={form.profile_picture || ''} onChange={updateForm} maxLength="255" placeholder="Optional image path" />
            </label>
            {role === 'Student' && (
              <>
                <label>
                  Grade level
                  <input name="grade_level" value={form.grade_level || ''} onChange={updateForm} />
                </label>
                <label>
                  Learning goals
                  <textarea name="learning_goals" value={form.learning_goals || ''} onChange={updateForm} rows="3" />
                </label>
              </>
            )}
            {role === 'Tutor' && (
              <>
                <label>
                  Education level
                  <input name="education_level" value={form.education_level || ''} onChange={updateForm} />
                </label>
                <label>
                  Hourly rate (₱)
                  <input type="number" name="hourly_rate" value={form.hourly_rate ?? ''} onChange={updateForm} min="0" />
                </label>
                <label>
                  Biography
                  <textarea name="bio" value={form.bio || ''} onChange={updateForm} rows="3" />
                </label>
              </>
            )}
          </>
        )

      default:
        return null
    }
  }

  const modalTitles = {
    booking: 'Book a tutoring session',
    feedback: 'Submit session feedback',
    note: 'Create session note',
    'tutor-status': 'Update tutor verification',
    recommendation: 'Create recommendation',
    profile: 'Edit your profile',
  }

  return (
    <div className={`app-shell ${collapsed ? 'sidebar-collapsed' : ''}`}>
      {mobileMenu && (
        <button className="mobile-overlay" aria-label="Close menu" onClick={() => setMobileMenu(false)} />
      )}

      <aside className={`sidebar ${mobileMenu ? 'mobile-open' : ''}`}>
        <div className="brand">
          <div className="brand-mark"><GraduationCap size={23} /></div>
          <div className="brand-name">
            <strong>InnovIT</strong>
            <span>LEARNING PLATFORM</span>
          </div>
          <button className="sidebar-close" onClick={() => setMobileMenu(false)} aria-label="Close sidebar">
            <X size={19} />
          </button>
        </div>

        <div className="sidebar-label">WORKSPACE</div>

        <nav className="sidebar-nav">
          {navItems.map((item) => {
            const Icon = item.icon
            return (
              <button
                key={item.id}
                className={`nav-item ${activePage === item.id ? 'active' : ''}`}
                onClick={() => {
                  setActivePage(item.id)
                  setSearch('')
                  setMobileMenu(false)
                }}
                title={collapsed ? item.label : ''}
              >
                <Icon size={19} />
                <span>{item.label}</span>
              </button>
            )
          })}
        </nav>

        <div className="sidebar-bottom">
          <div className="sidebar-help">
            <div className="help-icon"><CircleHelpFallback /></div>
            <div>
              <strong>Need help?</strong>
              <span>Support is here for you.</span>
            </div>
          </div>
          <button className="logout-button" onClick={handleLogout}>
            <LogOut size={18} />
            <span>Sign out</span>
          </button>
        </div>
      </aside>

      <main className="main-area">
        <header className="topbar">
          <div className="topbar-left">
            <button className="menu-button" onClick={() => setMobileMenu(true)} aria-label="Open menu">
              <Menu size={21} />
            </button>
            <button className="collapse-button" onClick={() => setCollapsed(!collapsed)} aria-label="Toggle sidebar">
              <PanelLeftClose size={19} />
            </button>
            <div className="breadcrumb">
              <span>Workspace</span>
              <ChevronRight size={14} />
              <strong>{page.title}</strong>
            </div>
          </div>

          <div className="topbar-right">
            <button className="icon-button" onClick={() => setRefreshKey((previous) => previous + 1)} title="Refresh data">
              <RefreshCw size={18} />
            </button>
            <div className="topbar-divider" />
            <div className="user-menu">
              <div className="user-avatar">
                {(user.full_name || 'U').charAt(0).toUpperCase()}
              </div>
              <div className="user-copy">
                <strong>{user.full_name}</strong>
                <span>{role}</span>
              </div>
            </div>
          </div>
        </header>

        <div className="page-content">
          <div className="page-heading">
            <div>
              <span className="eyebrow">INNOVIT WORKSPACE</span>
              <h1>{page.title}</h1>
              <p>{page.description}</p>
            </div>
            {activePage !== 'overview' && (
              <button
                className="icon-button refresh-page"
                onClick={() => setRefreshKey((previous) => previous + 1)}
                title="Refresh"
              >
                <RefreshCw size={18} />
              </button>
            )}
          </div>

          {error && (
            <div className="alert alert-error">
              <AlertCircle size={18} />
              <span>{error}</span>
              <button onClick={() => setError('')} aria-label="Dismiss error"><X size={17} /></button>
            </div>
          )}

          {notice && (
            <div className="alert alert-success">
              <CheckCircle2 size={18} />
              <span>{notice}</span>
              <button onClick={() => setNotice('')} aria-label="Dismiss message"><X size={17} /></button>
            </div>
          )}

          {loading && (
            <div className="loading-indicator">
              <span className="loading-spinner" />
              Loading workspace data...
            </div>
          )}

          {renderPage()}

          <footer className="page-footer">
            <span>© {new Date().getFullYear()} InnovIT Learning Platform</span>
            <span>Learn together. Achieve more.</span>
          </footer>
        </div>
      </main>

      {modal && (
        <div className="modal-backdrop" onMouseDown={(event) => {
          if (event.target === event.currentTarget) setModal(null)
        }}>
          <section className="modal-card">
            <div className="modal-heading">
              <div>
                <span className="eyebrow">INNOVIT WORKSPACE</span>
                <h2>{modalTitles[modal.type]}</h2>
              </div>
              <button className="icon-button" onClick={() => setModal(null)} aria-label="Close dialog">
                <X size={20} />
              </button>
            </div>

            <form className="modal-form" onSubmit={submitAction}>
              {renderModalFields()}
              <div className="modal-actions">
                <button type="button" className="secondary-button" onClick={() => setModal(null)}>
                  Cancel
                </button>
                <button type="submit" className="primary-button" disabled={saving}>
                  {saving ? 'Saving...' : 'Save changes'}
                </button>
              </div>
            </form>
          </section>
        </div>
      )}
    </div>
  )
}

function CircleHelpFallback() {
  return <span className="help-question">?</span>
}

export default App
