import { useState } from 'react'
import { Alert, Button, cardClass, Field, inputClass, PageHeader } from '../../components/ui.jsx'
import { useApp } from '../../context/AppState.jsx'

export default function ManageHolds() {
  const { data, placeHold, removeHold, grantOverride, removeOverride } = useApp()
  const [hold, setHold] = useState({
    studentId: data.students[0].id,
    type: 'Advising hold',
    contact: 'Academic Advising (advising@university.edu)',
  })
  const [override, setOverride] = useState({ studentId: 'riley', courseId: 'cs201' })
  const [holdError, setHoldError] = useState('')
  const [overrideError, setOverrideError] = useState('')

  function submitHold(event) {
    event.preventDefault()
    const result = placeHold(hold)
    setHoldError(result.ok ? '' : result.message)
  }

  function submitOverride(event) {
    event.preventDefault()
    const result = grantOverride(override.studentId, override.courseId)
    setOverrideError(result.ok ? '' : result.message)
  }

  return (
    <div>
      <PageHeader
        title="Holds and Overrides"
        chips={[{ code: 'UC-11', text: 'Holds and Overrides' }]}
      />
      <p className="mb-4 text-sm text-slate-600">
        A hold blocks registration. A prerequisite override is checked the next time a student registers or a waitlist
        seat is offered.
      </p>

      <div className="grid gap-4 lg:grid-cols-2">
        <section className={`${cardClass} p-4`}>
          <h2 className="mb-3 text-lg font-semibold text-ink">Place a hold</h2>
          <form onSubmit={submitHold} className="grid gap-3">
            {holdError && <Alert>{holdError}</Alert>}
            <Field label="Student">
              <select
                className={inputClass}
                value={hold.studentId}
                onChange={(event) => setHold({ ...hold, studentId: event.target.value })}
              >
                {data.students.map((student) => (
                  <option key={student.id} value={student.id}>
                    {student.name}
                  </option>
                ))}
              </select>
            </Field>
            <Field label="Hold type">
              <input className={inputClass} value={hold.type} onChange={(event) => setHold({ ...hold, type: event.target.value })} />
            </Field>
            <Field label="Who to contact">
              <input
                className={inputClass}
                value={hold.contact}
                onChange={(event) => setHold({ ...hold, contact: event.target.value })}
              />
            </Field>
            <Button type="submit">Place hold</Button>
          </form>

          <h3 className="mb-2 mt-6 text-sm font-semibold text-slate-700">Current holds</h3>
          {data.holds.length === 0 ? (
            <p className="text-sm text-slate-600">No holds.</p>
          ) : (
            <ul className="space-y-2">
              {data.holds.map((item) => {
                const student = data.students.find((person) => person.id === item.studentId)
                return (
                  <li key={item.id} className="flex items-start justify-between gap-3 rounded-lg border border-slate-200 p-3 text-sm">
                    <div>
                      <p className="font-semibold">{student.name}</p>
                      <p>{item.type}</p>
                      <p className="text-slate-600">{item.contact}</p>
                    </div>
                    <Button variant="ghost" onClick={() => removeHold(item.id)}>
                      Remove
                    </Button>
                  </li>
                )
              })}
            </ul>
          )}
        </section>

        <section className={`${cardClass} p-4`}>
          <h2 className="mb-3 text-lg font-semibold text-ink">Grant a prerequisite override</h2>
          <form onSubmit={submitOverride} className="grid gap-3">
            {overrideError && <Alert>{overrideError}</Alert>}
            <Field label="Student">
              <select
                className={inputClass}
                value={override.studentId}
                onChange={(event) => setOverride({ ...override, studentId: event.target.value })}
              >
                {data.students.map((student) => (
                  <option key={student.id} value={student.id}>
                    {student.name}
                  </option>
                ))}
              </select>
            </Field>
            <Field label="Course">
              <select
                className={inputClass}
                value={override.courseId}
                onChange={(event) => setOverride({ ...override, courseId: event.target.value })}
              >
                {data.courses.map((course) => (
                  <option key={course.id} value={course.id}>
                    {course.subject} {course.number} {course.name}
                  </option>
                ))}
              </select>
            </Field>
            <Button type="submit">Grant override</Button>
          </form>

          <h3 className="mb-2 mt-6 text-sm font-semibold text-slate-700">Current overrides</h3>
          {data.overrides.length === 0 ? (
            <p className="text-sm text-slate-600">No overrides yet.</p>
          ) : (
            <ul className="space-y-2">
              {data.overrides.map((item) => {
                const student = data.students.find((person) => person.id === item.studentId)
                const course = data.courses.find((entry) => entry.id === item.courseId)
                return (
                  <li key={item.id} className="flex items-center justify-between gap-3 rounded-lg border border-slate-200 p-3 text-sm">
                    <span>
                      {student.name} · {course.subject} {course.number} {course.name}
                    </span>
                    <Button variant="ghost" onClick={() => removeOverride(item.id)}>
                      Remove
                    </Button>
                  </li>
                )
              })}
            </ul>
          )}
        </section>
      </div>
    </div>
  )
}
