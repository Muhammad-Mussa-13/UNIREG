import { useState } from 'react'
import Modal from '../../components/Modal.jsx'
import WeeklyCalendar from '../../components/WeeklyCalendar.jsx'
import { Alert, Button, cardClass, PageHeader } from '../../components/ui.jsx'
import { useApp } from '../../context/AppState.jsx'
import { formatMeeting, sectionTitle } from '../../logic/format.js'

export default function MySchedule() {
  const { data, currentStudent, currentTerm, describeDrop, drop } = useApp()
  const [pendingId, setPendingId] = useState(null)

  const enrolled = data.enrollments
    .filter((entry) => entry.studentId === currentStudent.id)
    .map((entry) => data.sections.find((section) => section.id === entry.sectionId))
    .filter((section) => section && section.termId === currentTerm.id)

  const blocks = enrolled.map((section) => {
    const course = data.courses.find((item) => item.id === section.courseId)
    const room = data.rooms.find((item) => item.id === section.roomId)
    return {
      id: section.id,
      subject: course.subject,
      days: section.days,
      startTime: section.startTime,
      endTime: section.endTime,
      label: `${course.subject} ${course.number}-${section.sectionNumber}`,
      detail: room.name,
    }
  })

  const pending = enrolled.find((section) => section.id === pendingId) ?? null
  const deadline = pending ? describeDrop(pending.id) : null

  function confirmDrop() {
    const result = drop(pending.id)
    if (result.ok || result.blocked) setPendingId(null)
  }

  return (
    <div>
      <PageHeader
        title="My Schedule"
        chips={[
          { code: 'UC-06', text: 'My Schedule' },
          { code: 'UC-07', text: 'Drop Section' },
        ]}
      />
      <p className="mb-4 text-sm text-slate-600">{currentTerm.name}, Monday through Friday.</p>

      <div className={`${cardClass} mb-6 p-3`}>
        {enrolled.length === 0 ? (
          <p className="p-2 text-sm text-slate-600">Nothing on the calendar yet.</p>
        ) : (
          <WeeklyCalendar blocks={blocks} />
        )}
      </div>

      <h2 className="mb-3 text-lg font-semibold text-ink">List view</h2>
      {enrolled.length === 0 ? (
        <p className="text-sm text-slate-600">You are not registered for any sections this term.</p>
      ) : (
        <div className="grid gap-3">
          {enrolled.map((section) => {
            const course = data.courses.find((item) => item.id === section.courseId)
            const instructor = data.instructors.find((item) => item.id === section.instructorId)
            const room = data.rooms.find((item) => item.id === section.roomId)
            return (
              <article key={section.id} className={`${cardClass} flex flex-wrap items-center justify-between gap-3 p-4`}>
                <div>
                  <h3 className="font-semibold text-ink">{sectionTitle(section, course)}</h3>
                  <p className="text-sm text-slate-600">
                    {formatMeeting(section)} · {instructor.name} · {room.name}
                  </p>
                </div>
                <Button variant="danger" onClick={() => setPendingId(section.id)}>
                  Drop
                </Button>
              </article>
            )
          })}
        </div>
      )}

      {pending && (
        <Modal title="Drop this section?" chips={[{ code: 'UC-07', text: 'Drop Section' }]} onClose={() => setPendingId(null)}>
          <p className="text-sm font-semibold text-ink">
            {sectionTitle(pending, data.courses.find((item) => item.id === pending.courseId))}
          </p>
          <p className="mt-2 text-sm text-slate-700">{formatMeeting(pending)}</p>
          <div className="mt-3">
            <Alert tone={deadline.ok ? 'info' : 'error'}>{deadline.message}</Alert>
          </div>
          <div className="mt-4 flex gap-2">
            <Button variant="ghost" onClick={() => setPendingId(null)}>
              {deadline.ok ? 'Cancel' : 'Close'}
            </Button>
            {deadline.ok && (
              <Button variant="danger" onClick={confirmDrop}>
                Drop
              </Button>
            )}
          </div>
        </Modal>
      )}
    </div>
  )
}
