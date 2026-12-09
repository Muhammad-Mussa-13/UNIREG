import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { registrarAccount, studentDemoNotes } from '../data/mockData.js'
import { useApp } from '../context/AppState.jsx'
import UseCaseLabel from '../components/UseCaseLabel.jsx'
import { Button, Field, inputClass } from '../components/ui.jsx'

const ROLES = [
  { id: 'student', label: 'Student' },
  { id: 'instructor', label: 'Instructor' },
  { id: 'registrar', label: 'Registrar' },
]

export default function Login() {
  const { data, signIn } = useApp()
  const navigate = useNavigate()
  const [role, setRole] = useState('student')
  const [personId, setPersonId] = useState(data.students[0].id)
  const [email, setEmail] = useState(data.students[0].email)
  const [password, setPassword] = useState('')

  useEffect(() => {
    document.title = 'Sign in · UniReg'
  }, [])

  function chooseRole(nextRole) {
    setRole(nextRole)
    if (nextRole === 'student') {
      setPersonId(data.students[0].id)
      setEmail(data.students[0].email)
    } else if (nextRole === 'instructor') {
      setPersonId(data.instructors[0].id)
      setEmail(data.instructors[0].email)
    } else {
      setPersonId('')
      setEmail(registrarAccount.email)
    }
  }

  function choosePerson(id) {
    setPersonId(id)
    const people = role === 'student' ? data.students : data.instructors
    const person = people.find((item) => item.id === id)
    if (person) setEmail(person.email)
  }

  function submit(event) {
    event.preventDefault()
    // Password is intentionally ignored. This is a clickable prototype, not real authentication.
    signIn({ role, personId })
    const home = { student: '/dashboard', instructor: '/my-sections', registrar: '/sections' }
    navigate(home[role])
  }

  const people = role === 'student' ? data.students : data.instructors

  return (
    <div className="grid min-h-screen lg:grid-cols-2">
      <section className="hidden flex-col justify-between bg-ink px-12 py-12 text-white lg:flex">
        <div>
          <p className="font-serif text-4xl">UniReg</p>
          <p className="mt-3 max-w-md text-slate-300">
            University course registration. This prototype keeps every record in memory so a class can
            walk through registration, waitlists, drops, and registrar checks without a database.
          </p>
        </div>
        <p className="text-sm text-slate-400">Demo date is December 8, 2026. Spring 2027 registration is open.</p>
      </section>

      <section className="flex items-center justify-center px-4 py-10">
        <form onSubmit={submit} className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <div className="mb-5 lg:hidden">
            <p className="font-serif text-3xl text-ink">UniReg</p>
            <p className="text-sm text-slate-500">University course registration</p>
          </div>
          <UseCaseLabel code="UC-00" text="Sign in by role" />
          <h1 className="mt-3 font-serif text-2xl text-ink">Sign in</h1>
          <p className="mt-1 text-sm text-slate-500">Any password works. Pick a role, then a demo person.</p>

          <div className="mt-5 grid grid-cols-3 gap-2" role="group" aria-label="Role">
            {ROLES.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => chooseRole(item.id)}
                className={`rounded-lg border px-2 py-2 text-sm font-semibold ${
                  role === item.id ? 'border-brand bg-brand text-white' : 'border-slate-300 text-slate-700'
                }`}
              >
                {item.label}
              </button>
            ))}
          </div>

          {role !== 'registrar' && (
            <div className="mt-4">
              <Field label="Sign in as">
                <select className={inputClass} value={personId} onChange={(event) => choosePerson(event.target.value)}>
                  {people.map((person) => (
                    <option key={person.id} value={person.id}>
                      {person.name}
                      {person.department ? ` · ${person.department}` : ''}
                    </option>
                  ))}
                </select>
              </Field>
              {role === 'student' && (
                <p className="mt-2 text-sm leading-relaxed text-slate-600">{studentDemoNotes[personId]}</p>
              )}
            </div>
          )}

          <div className="mt-4 space-y-3">
            <Field label="Email">
              <input className={inputClass} type="email" value={email} onChange={(event) => setEmail(event.target.value)} />
            </Field>
            <Field label="Password">
              <input
                className={inputClass}
                type="password"
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                placeholder="Any password"
                autoComplete="current-password"
              />
            </Field>
          </div>

          <Button className="mt-5 w-full" type="submit">
            Sign in
          </Button>
        </form>
      </section>
    </div>
  )
}
