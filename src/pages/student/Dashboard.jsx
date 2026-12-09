import { Link } from 'react-router-dom'
import CreditMeter from '../../components/CreditMeter.jsx'
import StatusBadge, { StatusLegend } from '../../components/StatusBadge.jsx'
import { Alert, cardClass, PageHeader } from '../../components/ui.jsx'
import { useApp } from '../../context/AppState.jsx'
import { formatDate, formatMeeting, sectionTitle, waitlistFor, waitlistPosition } from '../../logic/format.js'
import { creditsInTerm } from '../../logic/registrationRules.js'

export default function Dashboard() {
  const { data, currentStudent, currentTerm } = useApp()
  const credits = creditsInTerm(currentStudent, currentTerm.id, data)
  const holds = data.holds.filter((hold) => hold.studentId === currentStudent.id)

  const registered = data.enrollments
    .filter((entry) => entry.studentId === currentStudent.id)
    .map((entry) => data.sections.find((section) => section.id === entry.sectionId))
    .filter((section) => section && section.termId === currentTerm.id)

  const waiting = data.waitlist
    .filter((entry) => entry.studentId === currentStudent.id)
    .map((entry) => data.sections.find((section) => section.id === entry.sectionId))
    .filter((section) => section && section.termId === currentTerm.id)

  return (
    <div>
      <PageHeader title="Dashboard" chips={[{ code: 'UC-01', text: 'Dashboard' }]} />
      <p className="mb-4 text-sm text-slate-600">
        {currentTerm.name}. Demo date {formatDate(data.today)}. Registration is open{' '}
        {formatDate(currentTerm.registrationOpen)} through {formatDate(currentTerm.registrationClose)}.
      </p>

      {holds.length > 0 && (
        <div className="mb-4">
          <Alert tone="warning">
            {holds.map((hold) => (
              <p key={hold.id}>
                <span className="font-semibold">{hold.type}.</span> Contact {hold.contact} before you register.
              </p>
            ))}
          </Alert>
        </div>
      )}

      <div className={`${cardClass} mb-5 p-4`}>
        <CreditMeter credits={credits} />
      </div>

      <div className="mb-6">
        <StatusLegend />
      </div>

      <section className="mb-8">
        <h2 className="mb-3 text-lg font-semibold text-ink">Registered sections</h2>
        {registered.length === 0 ? (
          <p className="text-sm text-slate-600">You are not registered for any sections this term.</p>
        ) : (
          <div className="grid gap-3 md:grid-cols-2">
            {registered.map((section) => {
              const course = data.courses.find((item) => item.id === section.courseId)
              const instructor = data.instructors.find((item) => item.id === section.instructorId)
              const room = data.rooms.find((item) => item.id === section.roomId)
              return (
                <article key={section.id} className={`${cardClass} p-4`}>
                  <div className="mb-2 flex items-start justify-between gap-2">
                    <h3 className="font-semibold text-ink">{sectionTitle(section, course)}</h3>
                    <StatusBadge status="Registered" />
                  </div>
                  <p className="text-sm text-slate-600">{formatMeeting(section)}</p>
                  <p className="text-sm text-slate-600">
                    {instructor.name} · {room.name} · {course.credits} credits
                  </p>
                </article>
              )
            })}
          </div>
        )}
        <Link to="/my-schedule" className="mt-3 inline-block text-sm font-semibold text-brand">
          Open My Schedule
        </Link>
      </section>

      <section>
        <h2 className="mb-3 text-lg font-semibold text-ink">Waitlist positions</h2>
        {waiting.length === 0 ? (
          <p className="text-sm text-slate-600">You are not on a waitlist.</p>
        ) : (
          <div className="grid gap-3 md:grid-cols-2">
            {waiting.map((section) => {
              const course = data.courses.find((item) => item.id === section.courseId)
              const position = waitlistPosition(section.id, currentStudent.id, data)
              const size = waitlistFor(section.id, data).length
              return (
                <article key={section.id} className={`${cardClass} p-4`}>
                  <div className="mb-2 flex items-start justify-between gap-2">
                    <h3 className="font-semibold text-ink">{sectionTitle(section, course)}</h3>
                    <StatusBadge status="Waitlisted" />
                  </div>
                  <p className="text-sm text-slate-700">
                    Position {position} of {size}
                  </p>
                </article>
              )
            })}
          </div>
        )}
      </section>
    </div>
  )
}
