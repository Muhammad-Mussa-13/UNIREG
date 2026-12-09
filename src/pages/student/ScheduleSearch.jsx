import { useState } from 'react'
import Modal from '../../components/Modal.jsx'
import StatusBadge, { StatusLegend } from '../../components/StatusBadge.jsx'
import { Alert, Button, cardClass, Field, inputClass, PageHeader } from '../../components/ui.jsx'
import { useApp } from '../../context/AppState.jsx'
import { DAYS, formatMeeting, sectionStatus, sectionTitle, waitlistFor, waitlistPosition } from '../../logic/format.js'
import UseCaseLabel from '../../components/UseCaseLabel.jsx'

const emptyFilters = (termId) => ({
  termId,
  subject: 'all',
  number: '',
  instructorId: 'all',
  day: 'all',
})

export default function ScheduleSearch() {
  const { data, currentStudent, currentTerm, register, joinWaitlist } = useApp()
  const [filters, setFilters] = useState(() => emptyFilters(currentTerm.id))
  const [activeId, setActiveId] = useState(null)
  const [result, setResult] = useState(null)

  const subjects = [...new Set(data.courses.map((course) => course.subject))]

  const rows = data.sections.filter((section) => {
    const course = data.courses.find((item) => item.id === section.courseId)
    if (filters.termId !== 'all' && section.termId !== filters.termId) return false
    if (filters.subject !== 'all' && course.subject !== filters.subject) return false
    if (filters.number && !course.number.includes(filters.number.trim())) return false
    if (filters.instructorId !== 'all' && section.instructorId !== filters.instructorId) return false
    if (filters.day !== 'all' && !section.days.includes(filters.day)) return false
    return true
  })

  function setFilter(key, value) {
    setFilters((current) => ({ ...current, [key]: value }))
  }

  function openDetails(sectionId) {
    setActiveId(sectionId)
    setResult(null)
  }

  // UC-04. The rules live in buildRegistration; this only shows what came back.
  function attemptRegister(sectionId) {
    const next = register(sectionId)
    if (next.ok) {
      setActiveId(null)
      setResult(null)
      return
    }
    setActiveId(sectionId)
    setResult(next)
  }

  function attemptJoin(sectionId) {
    const next = joinWaitlist(sectionId)
    if (next.ok) {
      setActiveId(null)
      setResult(null)
      return
    }
    setResult(next)
  }

  const active = data.sections.find((section) => section.id === activeId) ?? null

  return (
    <div>
      <PageHeader title="Schedule of Classes" chips={[{ code: 'UC-02', text: 'Search Schedule' }]} />
      <div className="mb-4">
        <StatusLegend />
      </div>

      <form className={`${cardClass} mb-4 grid gap-3 p-4 sm:grid-cols-2 lg:grid-cols-5`}>
        <Field label="Term">
          <select className={inputClass} value={filters.termId} onChange={(event) => setFilter('termId', event.target.value)}>
            <option value="all">All terms</option>
            {data.terms.map((term) => (
              <option key={term.id} value={term.id}>
                {term.name}
              </option>
            ))}
          </select>
        </Field>
        <Field label="Subject">
          <select className={inputClass} value={filters.subject} onChange={(event) => setFilter('subject', event.target.value)}>
            <option value="all">All subjects</option>
            {subjects.map((subject) => (
              <option key={subject}>{subject}</option>
            ))}
          </select>
        </Field>
        <Field label="Course number">
          <input
            className={inputClass}
            value={filters.number}
            onChange={(event) => setFilter('number', event.target.value)}
            placeholder="101"
          />
        </Field>
        <Field label="Instructor">
          <select
            className={inputClass}
            value={filters.instructorId}
            onChange={(event) => setFilter('instructorId', event.target.value)}
          >
            <option value="all">All instructors</option>
            {data.instructors.map((instructor) => (
              <option key={instructor.id} value={instructor.id}>
                {instructor.name}
              </option>
            ))}
          </select>
        </Field>
        <Field label="Day">
          <select className={inputClass} value={filters.day} onChange={(event) => setFilter('day', event.target.value)}>
            <option value="all">Any day</option>
            {DAYS.map((day) => (
              <option key={day}>{day}</option>
            ))}
          </select>
        </Field>
      </form>

      <p className="mb-3 text-sm text-slate-500">{rows.length} sections</p>

      <div className="hidden md:block">
        <div className={`${cardClass} overflow-x-auto`}>
          <table className="w-full min-w-[880px] text-left text-sm">
            <thead className="border-b border-slate-200 text-xs uppercase tracking-wide text-slate-500">
              <tr>
                <th className="px-3 py-3 font-semibold">Course</th>
                <th className="px-3 py-3 font-semibold">Section</th>
                <th className="px-3 py-3 font-semibold">Days / times</th>
                <th className="px-3 py-3 font-semibold">Instructor</th>
                <th className="px-3 py-3 font-semibold">Room</th>
                <th className="px-3 py-3 font-semibold">Seats left</th>
                <th className="px-3 py-3 font-semibold">Waitlist</th>
                <th className="px-3 py-3 font-semibold" />
              </tr>
            </thead>
            <tbody>
              {rows.map((section) => (
                <ResultRow
                  key={section.id}
                  section={section}
                  data={data}
                  studentId={currentStudent.id}
                  onOpen={openDetails}
                  onRegister={attemptRegister}
                />
              ))}
            </tbody>
          </table>
          {rows.length === 0 && <p className="p-4 text-sm text-slate-600">No sections match these filters.</p>}
        </div>
      </div>

      <div className="grid gap-3 md:hidden">
        {rows.length === 0 && <p className="text-sm text-slate-600">No sections match these filters.</p>}
        {rows.map((section) => (
          <ResultCard
            key={section.id}
            section={section}
            data={data}
            studentId={currentStudent.id}
            onOpen={openDetails}
            onRegister={attemptRegister}
          />
        ))}
      </div>

      {active && (
        <SectionDialog
          section={active}
          data={data}
          studentId={currentStudent.id}
          result={result}
          onClose={() => setActiveId(null)}
          onRegister={() => attemptRegister(active.id)}
          onJoin={() => attemptJoin(active.id)}
        />
      )}
    </div>
  )
}

function detailsFor(section, data, studentId) {
  const course = data.courses.find((item) => item.id === section.courseId)
  const instructor = data.instructors.find((item) => item.id === section.instructorId)
  const room = data.rooms.find((item) => item.id === section.roomId)
  const term = data.terms.find((item) => item.id === section.termId)
  const status = sectionStatus(section, studentId, data)
  const waiting = waitlistFor(section.id, data).length
  return { course, instructor, room, term, status, waiting }
}

function ResultRow({ section, data, studentId, onOpen, onRegister }) {
  const { course, instructor, room, status, waiting } = detailsFor(section, data, studentId)
  const seatDetail = status === 'Open' ? `${section.seatsLeft} left` : null
  return (
    <tr className="border-b border-slate-100 last:border-0">
      <td className="px-3 py-3">
        <button type="button" className="font-semibold text-brand" onClick={() => onOpen(section.id)}>
          {course.subject} {course.number} {course.name}
        </button>
      </td>
      <td className="px-3 py-3">{section.sectionNumber}</td>
      <td className="px-3 py-3">{formatMeeting(section)}</td>
      <td className="px-3 py-3">{instructor.name}</td>
      <td className="px-3 py-3">{room.name}</td>
      <td className="px-3 py-3">
        <StatusBadge status={status} detail={seatDetail} />
      </td>
      <td className="px-3 py-3">
        {waiting} / {section.waitlistCap}
      </td>
      <td className="px-3 py-3 text-right">
        <Button onClick={() => onRegister(section.id)}>Register</Button>
      </td>
    </tr>
  )
}

function ResultCard({ section, data, studentId, onOpen, onRegister }) {
  const { course, instructor, room, status, waiting } = detailsFor(section, data, studentId)
  const seatDetail = status === 'Open' ? `${section.seatsLeft} left` : null
  return (
    <article className={`${cardClass} p-4`}>
      <button type="button" className="text-left font-semibold text-brand" onClick={() => onOpen(section.id)}>
        {course.subject} {course.number}-{section.sectionNumber} {course.name}
      </button>
      <p className="mt-1 text-sm text-slate-600">{formatMeeting(section)}</p>
      <p className="text-sm text-slate-600">
        {instructor.name} · {room.name}
      </p>
      <div className="mt-3 flex flex-wrap items-center gap-2">
        <StatusBadge status={status} detail={seatDetail} />
        <span className="text-xs text-slate-500">
          Waitlist {waiting} / {section.waitlistCap}
        </span>
      </div>
      <Button className="mt-3" onClick={() => onRegister(section.id)}>
        Register
      </Button>
    </article>
  )
}

function SectionDialog({ section, data, studentId, result, onClose, onRegister, onJoin }) {
  const { course, instructor, room, term, status, waiting } = detailsFor(section, data, studentId)
  const prerequisites = course.prerequisiteIds.map((id) => data.courses.find((item) => item.id === id))
  const seatDetail = status === 'Open' ? `${section.seatsLeft} left` : null
  const position = waitlistPosition(section.id, studentId, data)

  return (
    <Modal
      title={sectionTitle(section, course)}
      chips={[
        { code: 'UC-03', text: 'Section Details' },
        { code: 'UC-04', text: 'Register for Section' },
      ]}
      onClose={onClose}
    >
      <div className="mb-3">
        <StatusBadge status={status} detail={seatDetail} />
      </div>
      <p className="text-sm text-slate-700">{course.description}</p>
      <dl className="mt-3 space-y-1 text-sm text-slate-700">
        <div>Term: {term.name}</div>
        <div>Section {section.sectionNumber}</div>
        <div>{formatMeeting(section)}</div>
        <div>
          {instructor.name} · {room.name}
        </div>
        <div>
          {course.credits} credits · {section.seatsLeft} seats left · waitlist {waiting} / {section.waitlistCap}
        </div>
        <div>
          Prerequisites:{' '}
          {prerequisites.length === 0
            ? 'None'
            : prerequisites.map((item) => `${item.subject} ${item.number} ${item.name}`).join(', ')}
        </div>
      </dl>

      {position && (
        <div className="mt-4">
          <Alert tone="warning">You are already on the waitlist (position {position}).</Alert>
        </div>
      )}

      {result && !result.ok && (
        <div className="mt-4">
          <Alert tone={result.full ? 'warning' : 'error'}>
            <p>{result.message}</p>
            {result.eligibility && (
              <p className="mt-1 text-xs">Checks run in order and stop at the first failure.</p>
            )}
          </Alert>
        </div>
      )}

      <div className="mt-4 flex flex-wrap items-center gap-2">
        <Button onClick={onRegister}>Register</Button>
        {result?.full && (
          <>
            <UseCaseLabel code="UC-05" text="Join Waitlist" />
            <UseCaseLabel code="FR8" text="Waitlist" />
            <Button onClick={onJoin}>Join Waitlist</Button>
          </>
        )}
      </div>
    </Modal>
  )
}
