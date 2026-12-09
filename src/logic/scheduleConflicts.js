import { courseCode, sectionTitle, sortDays } from './format.js'

// Two meetings clash when they share a weekday and the clock times overlap.
// "09:00" < "10:50" works because the stored times are zero-padded 24-hour strings.
export function timesOverlap(startA, endA, startB, endB) {
  return startA < endB && startB < endA
}

export function meetingsClash(a, b) {
  const shareADay = a.days.some((day) => b.days.includes(day))
  if (!shareADay) return false
  return timesOverlap(a.startTime, a.endTime, b.startTime, b.endTime)
}

function labelOf(section, data) {
  const course = data.courses.find((item) => item.id === section.courseId)
  const term = data.terms.find((item) => item.id === section.termId)
  return `${sectionTitle(section, course)} (${term.name})`
}

/**
 * UC-08. Used by Save on Add Section, including a section copied from a past term.
 * Rejects the save when the same instructor or the same room is already booked
 * at an overlapping day and time in that term.
 */
export function findBookingConflict(candidate, data) {
  const clashes = data.sections.filter(
    (section) =>
      section.termId === candidate.termId &&
      section.id !== candidate.id &&
      meetingsClash(section, candidate),
  )

  const instructorClash = clashes.find((section) => section.instructorId === candidate.instructorId)
  if (instructorClash) {
    const instructor = data.instructors.find((item) => item.id === candidate.instructorId)
    return {
      ok: false,
      message: `${instructor.name} is already teaching ${labelOf(instructorClash, data)} at this time.`,
    }
  }

  const roomClash = clashes.find((section) => section.roomId === candidate.roomId)
  if (roomClash) {
    const room = data.rooms.find((item) => item.id === candidate.roomId)
    return {
      ok: false,
      message: `${room.name} is already booked for ${labelOf(roomClash, data)} at this time.`,
    }
  }

  return { ok: true }
}

function required(candidate) {
  if (!candidate.sectionNumber.trim()) return 'Enter a section number.'
  if (!candidate.courseId) return 'Choose a course.'
  if (!candidate.termId) return 'Choose a term.'
  if (!candidate.instructorId) return 'Choose an instructor.'
  if (!candidate.roomId) return 'Choose a room.'
  if (!candidate.days.length) return 'Choose at least one day.'
  if (!candidate.startTime || !candidate.endTime) return 'Enter a start and end time.'
  if (candidate.startTime >= candidate.endTime) return 'End time must be after the start time.'
  return ''
}

/**
 * UC-08 Save. Copy from past term only fills the form; this function still
 * runs the instructor and room check before the section is stored.
 */
export function buildNewSection(candidate, data, id) {
  const missing = required(candidate)
  if (missing) return { ok: false, message: missing }

  const capacity = Number(candidate.capacity)
  const waitlistCap = Number(candidate.waitlistCap)
  if (!Number.isInteger(capacity) || capacity < 1) {
    return { ok: false, message: 'Capacity must be a whole number of at least 1.' }
  }
  if (!Number.isInteger(waitlistCap) || waitlistCap < 0) {
    return { ok: false, message: 'Waitlist cap must be a whole number, 0 or more.' }
  }

  const duplicate = data.sections.find(
    (section) =>
      section.termId === candidate.termId &&
      section.courseId === candidate.courseId &&
      section.sectionNumber === candidate.sectionNumber.trim(),
  )
  if (duplicate) {
    const course = data.courses.find((item) => item.id === candidate.courseId)
    const term = data.terms.find((item) => item.id === candidate.termId)
    return {
      ok: false,
      message: `${courseCode(course)}-${candidate.sectionNumber.trim()} already exists in ${term.name}.`,
    }
  }

  const draft = {
    id,
    courseId: candidate.courseId,
    sectionNumber: candidate.sectionNumber.trim(),
    termId: candidate.termId,
    instructorId: candidate.instructorId,
    days: sortDays(candidate.days),
    startTime: candidate.startTime,
    endTime: candidate.endTime,
    roomId: candidate.roomId,
    capacity,
    waitlistCap,
  }

  const conflict = findBookingConflict(draft, data)
  if (!conflict.ok) return conflict

  const course = data.courses.find((item) => item.id === draft.courseId)
  const section = { ...draft, seatsLeft: capacity }
  return {
    ok: true,
    message: `Saved ${sectionTitle(section, course)}.`,
    nextData: { ...data, sections: [...data.sections, section] },
  }
}
