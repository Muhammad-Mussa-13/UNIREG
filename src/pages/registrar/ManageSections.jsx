import { useState } from 'react'
import StatusBadge from '../../components/StatusBadge.jsx'
import { Alert, Button, cardClass, Field, inputClass, PageHeader } from '../../components/ui.jsx'
import { useApp } from '../../context/AppState.jsx'
import { DAYS, formatMeeting, sectionStatus, sectionTitle, sortDays, waitlistFor } from '../../logic/format.js'

function blankForm(termId) {
  return {
    sectionNumber: '',
    courseId: '',
    termId,
    instructorId: '',
    days: [],
    startTime: '09:00',
    endTime: '09:50',
    roomId: '',
    capacity: '25',
    waitlistCap: '10',
  }
}

export default function ManageSections() {
  const { data, currentTerm, addSection } = useApp()
  const [showForm, setShowForm] = useState(false)
  const [form, setForm] = useState(() => blankForm(currentTerm.id))
  const [error, setError] = useState('')
  const [copyId, setCopyId] = useState('')

  const pastSections = data.sections.filter((section) => !data.terms.find((term) => term.id === section.termId).isCurrent)

  function update(key, value) {
    setForm((current) => ({ ...current, [key]: value }))
  }

  function toggleDay(day) {
    setForm((current) => {
      const days = current.days.includes(day) ? current.days.filter((item) => item !== day) : [...current.days, day]
      return { ...current, days: sortDays(days) }
    })
  }

  // If 01 is already used this term, pick the next free number so Save is not
  // stopped by a duplicate before the instructor and room check can run.
  function freeSectionNumber(courseId, termId, preferred) {
    const used = new Set(
      data.sections
        .filter((section) => section.courseId === courseId && section.termId === termId)
        .map((section) => section.sectionNumber),
    )
    if (!used.has(preferred)) return preferred
    for (let number = 1; number < 100; number += 1) {
      const candidate = String(number).padStart(2, '0')
      if (!used.has(candidate)) return candidate
    }
    return preferred
  }

  // Copy only prefills the form and moves the section into the current term.
  // Save still runs the instructor and room conflict check.
  function copyFromPast(sectionId) {
    setCopyId(sectionId)
    if (!sectionId) return
    const source = data.sections.find((section) => section.id === sectionId)
    setForm({
      sectionNumber: freeSectionNumber(source.courseId, currentTerm.id, source.sectionNumber),
      courseId: source.courseId,
      termId: currentTerm.id,
      instructorId: source.instructorId,
      days: [...source.days],
      startTime: source.startTime,
      endTime: source.endTime,
      roomId: source.roomId,
      capacity: String(source.capacity),
      waitlistCap: String(source.waitlistCap),
    })
    setShowForm(true)
    setError('')
  }

  function save(event) {
    event.preventDefault()
    const result = addSection(form)
    if (!result.ok) {
      setError(result.message)
      return
    }
    setError('')
    setCopyId('')
    setForm(blankForm(currentTerm.id))
    setShowForm(false)
  }

  const sorted = [...data.sections].sort((a, b) => {
    if (a.termId !== b.termId) return a.termId < b.termId ? 1 : -1
    return sectionTitle(a, data.courses.find((course) => course.id === a.courseId)).localeCompare(
      sectionTitle(b, data.courses.find((course) => course.id === b.courseId)),
    )
  })

  return (
    <div>
      <PageHeader title="Manage Sections" chips={[{ code: 'UC-08', text: 'Manage Sections' }]}>
        <Button onClick={() => setShowForm(true)}>Add Section</Button>
      </PageHeader>

      <div className={`${cardClass} mb-5 overflow-x-auto`}>
        <table className="w-full min-w-[860px] text-left text-sm">
          <thead className="border-b border-slate-200 text-xs uppercase tracking-wide text-slate-500">
            <tr>
              <th className="px-3 py-3 font-semibold">Term</th>
              <th className="px-3 py-3 font-semibold">Section</th>
              <th className="px-3 py-3 font-semibold">Meeting</th>
              <th className="px-3 py-3 font-semibold">Instructor</th>
              <th className="px-3 py-3 font-semibold">Room</th>
              <th className="px-3 py-3 font-semibold">Seats</th>
              <th className="px-3 py-3 font-semibold">Waitlist</th>
            </tr>
          </thead>
          <tbody>
            {sorted.map((section) => {
              const course = data.courses.find((item) => item.id === section.courseId)
              const instructor = data.instructors.find((item) => item.id === section.instructorId)
              const room = data.rooms.find((item) => item.id === section.roomId)
              const term = data.terms.find((item) => item.id === section.termId)
              const status = sectionStatus(section, null, data)
              return (
                <tr key={section.id} className="border-b border-slate-100 last:border-0">
                  <td className="px-3 py-3">{term.name}</td>
                  <td className="px-3 py-3 font-medium">{sectionTitle(section, course)}</td>
                  <td className="px-3 py-3">{formatMeeting(section)}</td>
                  <td className="px-3 py-3">{instructor.name}</td>
                  <td className="px-3 py-3">{room.name}</td>
                  <td className="px-3 py-3">
                    <StatusBadge status={status} detail={status === 'Open' ? `${section.seatsLeft} left` : null} />
                  </td>
                  <td className="px-3 py-3">
                    {waitlistFor(section.id, data).length} / {section.waitlistCap}
                  </td>
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>

      {showForm && (
        <form onSubmit={save} className={`${cardClass} p-4`}>
          <h2 className="mb-1 text-lg font-semibold text-ink">Add Section</h2>
          <p className="mb-4 text-sm text-slate-600">
            Copy from a past term fills this form and places the copy in {currentTerm.name}. If that section number is
            already used, the next free number is filled in. Save still blocks an instructor or room that is already
            booked.
          </p>

          <div className="mb-4 max-w-xl">
            <Field label="Copy from past term">
              <select className={inputClass} value={copyId} onChange={(event) => copyFromPast(event.target.value)}>
                <option value="">Choose a past section…</option>
                {pastSections.map((section) => {
                  const course = data.courses.find((item) => item.id === section.courseId)
                  const term = data.terms.find((item) => item.id === section.termId)
                  return (
                    <option key={section.id} value={section.id}>
                      {term.name}: {sectionTitle(section, course)}
                    </option>
                  )
                })}
              </select>
            </Field>
          </div>

          {error && (
            <div className="mb-4">
              <Alert>{error}</Alert>
            </div>
          )}

          <div className="grid gap-3 sm:grid-cols-2">
            <Field label="Section number">
              <input className={inputClass} value={form.sectionNumber} onChange={(event) => update('sectionNumber', event.target.value)} />
            </Field>
            <Field label="Course">
              <select className={inputClass} value={form.courseId} onChange={(event) => update('courseId', event.target.value)}>
                <option value="">Choose a course</option>
                {data.courses.map((course) => (
                  <option key={course.id} value={course.id}>
                    {course.subject} {course.number} {course.name}
                  </option>
                ))}
              </select>
            </Field>
            <Field label="Term">
              <select className={inputClass} value={form.termId} onChange={(event) => update('termId', event.target.value)}>
                {data.terms.map((term) => (
                  <option key={term.id} value={term.id}>
                    {term.name}
                  </option>
                ))}
              </select>
            </Field>
            <Field label="Instructor">
              <select
                className={inputClass}
                value={form.instructorId}
                onChange={(event) => update('instructorId', event.target.value)}
              >
                <option value="">Choose an instructor</option>
                {data.instructors.map((instructor) => (
                  <option key={instructor.id} value={instructor.id}>
                    {instructor.name}
                  </option>
                ))}
              </select>
            </Field>
            <Field label="Start time">
              <input className={inputClass} type="time" value={form.startTime} onChange={(event) => update('startTime', event.target.value)} />
            </Field>
            <Field label="End time">
              <input className={inputClass} type="time" value={form.endTime} onChange={(event) => update('endTime', event.target.value)} />
            </Field>
            <Field label="Room">
              <select className={inputClass} value={form.roomId} onChange={(event) => update('roomId', event.target.value)}>
                <option value="">Choose a room</option>
                {data.rooms.map((room) => (
                  <option key={room.id} value={room.id}>
                    {room.name}
                  </option>
                ))}
              </select>
            </Field>
            <Field label="Capacity">
              <input className={inputClass} type="number" min="1" value={form.capacity} onChange={(event) => update('capacity', event.target.value)} />
            </Field>
            <Field label="Waitlist cap">
              <input
                className={inputClass}
                type="number"
                min="0"
                value={form.waitlistCap}
                onChange={(event) => update('waitlistCap', event.target.value)}
              />
            </Field>
          </div>

          <fieldset className="mt-3">
            <legend className="mb-2 text-sm font-medium text-slate-700">Days</legend>
            <div className="flex flex-wrap gap-2">
              {DAYS.map((day) => (
                <label key={day} className="flex items-center gap-2 rounded-lg border border-slate-300 px-3 py-2 text-sm">
                  <input type="checkbox" checked={form.days.includes(day)} onChange={() => toggleDay(day)} />
                  {day}
                </label>
              ))}
            </div>
          </fieldset>

          <div className="mt-4 flex gap-2">
            <Button type="submit">Save</Button>
            <Button variant="ghost" onClick={() => setShowForm(false)}>
              Cancel
            </Button>
          </div>
        </form>
      )}
    </div>
  )
}
