// Display helpers only. Business rules live in registrationRules.js and scheduleConflicts.js.

export const DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri']

export function formatDate(iso) {
  const [year, month, day] = iso.split('-').map(Number)
  return new Date(year, month - 1, day).toLocaleDateString('en-US', {
    month: 'long',
    day: 'numeric',
    year: 'numeric',
  })
}

export function formatTime(hhmm) {
  const [hour24, minute] = hhmm.split(':').map(Number)
  const suffix = hour24 >= 12 ? 'PM' : 'AM'
  const hour = hour24 % 12 || 12
  return `${hour}:${String(minute).padStart(2, '0')} ${suffix}`
}

export function formatMeeting(section) {
  return `${section.days.join(', ')} ${formatTime(section.startTime)}–${formatTime(section.endTime)}`
}

export function courseCode(course) {
  return `${course.subject} ${course.number}`
}

export function courseTitle(course) {
  return `${course.subject} ${course.number} ${course.name}`
}

export function sectionTitle(section, course) {
  return `${course.subject} ${course.number}-${section.sectionNumber} ${course.name}`
}

export function sortDays(days) {
  return [...days].sort((a, b) => DAYS.indexOf(a) - DAYS.indexOf(b))
}

// Open / Full describe the section. Registered / Waitlisted describe this student.
export function sectionStatus(section, studentId, data) {
  if (studentId) {
    const enrolled = data.enrollments.some(
      (entry) => entry.studentId === studentId && entry.sectionId === section.id,
    )
    if (enrolled) return 'Registered'

    const listed = data.waitlist.some(
      (entry) => entry.studentId === studentId && entry.sectionId === section.id,
    )
    if (listed) return 'Waitlisted'
  }

  return section.seatsLeft <= 0 ? 'Full' : 'Open'
}

export function waitlistFor(sectionId, data) {
  return data.waitlist.filter((entry) => entry.sectionId === sectionId)
}

export function waitlistPosition(sectionId, studentId, data) {
  const index = waitlistFor(sectionId, data).findIndex((entry) => entry.studentId === studentId)
  return index === -1 ? null : index + 1
}
