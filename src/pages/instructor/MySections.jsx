import StatusBadge from '../../components/StatusBadge.jsx'
import { cardClass, PageHeader } from '../../components/ui.jsx'
import { useApp } from '../../context/AppState.jsx'
import { formatMeeting, sectionStatus, sectionTitle, waitlistFor } from '../../logic/format.js'

export default function MySections() {
  const { data, currentInstructor } = useApp()
  const mine = data.sections
    .filter((section) => section.instructorId === currentInstructor.id)
    .sort((a, b) => {
      const termA = data.terms.find((term) => term.id === a.termId)
      const termB = data.terms.find((term) => term.id === b.termId)
      if (termA.isCurrent !== termB.isCurrent) return termA.isCurrent ? -1 : 1
      return a.courseId.localeCompare(b.courseId) || a.sectionNumber.localeCompare(b.sectionNumber)
    })

  return (
    <div>
      <PageHeader title="My Sections" chips={[{ code: 'UC-12', text: 'My Sections' }]} />
      <p className="mb-4 text-sm text-slate-600">
        {currentInstructor.name} · {currentInstructor.department}. Class lists show enrolled students.
      </p>

      <div className="grid gap-4">
        {mine.map((section) => {
          const course = data.courses.find((item) => item.id === section.courseId)
          const room = data.rooms.find((item) => item.id === section.roomId)
          const term = data.terms.find((item) => item.id === section.termId)
          const students = data.enrollments
            .filter((entry) => entry.sectionId === section.id)
            .map((entry) => data.students.find((student) => student.id === entry.studentId))
            .sort((a, b) => a.name.localeCompare(b.name))
          const status = sectionStatus(section, null, data)
          const waiting = waitlistFor(section.id, data).length

          return (
            <article key={section.id} className={`${cardClass} p-4`}>
              <div className="mb-2 flex flex-wrap items-start justify-between gap-2">
                <div>
                  <h2 className="text-lg font-semibold text-ink">{sectionTitle(section, course)}</h2>
                  <p className="text-sm text-slate-600">
                    {term.name} · {formatMeeting(section)} · {room.name}
                  </p>
                  <p className="text-sm text-slate-600">
                    {students.length} enrolled · {section.seatsLeft} seats left · waitlist {waiting} / {section.waitlistCap}
                  </p>
                </div>
                <StatusBadge status={status} detail={status === 'Open' ? `${section.seatsLeft} left` : null} />
              </div>

              {students.length === 0 ? (
                <p className="text-sm text-slate-600">No students enrolled.</p>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-sm">
                    <thead className="border-b border-slate-200 text-xs uppercase tracking-wide text-slate-500">
                      <tr>
                        <th className="py-2 pr-3 font-semibold">Student</th>
                        <th className="py-2 font-semibold">Email</th>
                      </tr>
                    </thead>
                    <tbody>
                      {students.map((student) => (
                        <tr key={student.id} className="border-b border-slate-100 last:border-0">
                          <td className="py-2 pr-3">{student.name}</td>
                          <td className="py-2 text-slate-600">{student.email}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </article>
          )
        })}
      </div>
    </div>
  )
}
