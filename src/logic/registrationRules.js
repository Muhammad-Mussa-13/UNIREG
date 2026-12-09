import { formatDate, formatMeeting, sectionTitle, waitlistFor } from './format.js'
import { meetingsClash } from './scheduleConflicts.js'

// The catalog limit used by the credit check and the dashboard meter.
export const CREDIT_LIMIT = 18

function courseOf(section, data) {
  return data.courses.find((course) => course.id === section.courseId)
}

function termOf(section, data) {
  return data.terms.find((term) => term.id === section.termId)
}

export function creditsInTerm(student, termId, data) {
  return data.enrollments
    .filter((entry) => entry.studentId === student.id)
    .map((entry) => data.sections.find((section) => section.id === entry.sectionId))
    .filter((section) => section && section.termId === termId)
    .reduce((total, section) => total + courseOf(section, data).credits, 0)
}

// Check 1. Registration window closed — the message includes the term dates.
export function checkRegistrationWindow(term, today) {
  const open = today >= term.registrationOpen && today <= term.registrationClose
  if (open) return { ok: true }
  return {
    ok: false,
    message: `Registration is closed for ${term.name}. The registration window is ${formatDate(term.registrationOpen)} through ${formatDate(term.registrationClose)}.`,
  }
}

// Check 2. A hold blocks registration and names the office to contact.
export function checkHold(student, holds) {
  const mine = holds.filter((hold) => hold.studentId === student.id)
  if (mine.length === 0) return { ok: true }
  const message = mine
    .map((hold) => `You have a ${hold.type}. Contact ${hold.contact}.`)
    .join(' ')
  return { ok: false, message }
}

// Check 3. Names each missing prerequisite. An override for this course skips the check.
export function checkPrerequisites(student, course, data) {
  const waived = data.overrides.some(
    (override) => override.studentId === student.id && override.courseId === course.id,
  )
  if (waived) return { ok: true }

  const missing = course.prerequisiteIds
    .filter((id) => !student.completedCourseIds.includes(id))
    .map((id) => data.courses.find((item) => item.id === id))

  if (missing.length === 0) return { ok: true }

  const names = missing.map((item) => `${item.subject} ${item.number} ${item.name}`).join(', ')
  const label = missing.length === 1 ? 'prerequisite' : 'prerequisites'
  return {
    ok: false,
    message: `Missing ${label}: ${names}. Ask the registrar for an override.`,
  }
}

// Check 4. Same term, shared day, overlapping time. Names the section already on the schedule.
export function checkTimeConflict(student, section, data) {
  const clash = data.enrollments
    .filter((entry) => entry.studentId === student.id)
    .map((entry) => data.sections.find((item) => item.id === entry.sectionId))
    .filter((item) => item && item.termId === section.termId && item.id !== section.id)
    .find((item) => meetingsClash(item, section))

  if (!clash) return { ok: true }
  return {
    ok: false,
    message: `Time conflict with ${sectionTitle(clash, courseOf(clash, data))} (${formatMeeting(clash)}).`,
  }
}

// Check 5. Waitlisted courses are not enrollments, so they do not count toward the 18.
export function checkCreditLimit(student, course, section, data) {
  const current = creditsInTerm(student, section.termId, data)
  const next = current + course.credits
  if (next <= CREDIT_LIMIT) return { ok: true }
  return {
    ok: false,
    message: `Adding ${sectionTitle(section, course)} (${course.credits} credits) would put you at ${next} credits. Your current total is ${current}. The limit is ${CREDIT_LIMIT}.`,
  }
}

// Check 6. Any section of the same course counts, not only this section number.
export function checkAlreadyEnrolled(student, course, data) {
  const existing = data.enrollments
    .filter((entry) => entry.studentId === student.id)
    .map((entry) => data.sections.find((section) => section.id === entry.sectionId))
    .find((section) => section && section.courseId === course.id)

  if (!existing) return { ok: true }
  return {
    ok: false,
    message: `You are already enrolled in ${sectionTitle(existing, course)}.`,
  }
}

/**
 * UC-04. Runs the six registration checks in the required order and stops
 * at the first failure, so the message the student sees matches that rule.
 */
export function checkEligibility(student, section, data) {
  const term = termOf(section, data)
  const course = courseOf(section, data)
  const checks = [
    () => checkRegistrationWindow(term, data.today),
    () => checkHold(student, data.holds),
    () => checkPrerequisites(student, course, data),
    () => checkTimeConflict(student, section, data),
    () => checkCreditLimit(student, course, section, data),
    () => checkAlreadyEnrolled(student, course, data),
  ]

  for (const check of checks) {
    const result = check()
    if (!result.ok) return { ...result, eligibility: true }
  }
  return { ok: true }
}

// UC-07. The dialog calls this so the deadline text and the block use the same rule.
export function checkAddDropDeadline(term, today) {
  if (today > term.addDropDeadline) {
    return {
      ok: false,
      message: `The add/drop deadline for ${term.name} was ${formatDate(term.addDropDeadline)}. This drop is blocked. Contact the registrar.`,
    }
  }
  return {
    ok: true,
    message: `The add/drop deadline for ${term.name} is ${formatDate(term.addDropDeadline)}.`,
  }
}

/**
 * UC-04 Register. On success, seats left goes down by 1.
 * If every check passes and the section is full, returns full: true so the
 * screen can offer Join Waitlist instead of enrolling.
 */
export function buildRegistration(student, sectionId, data, ids) {
  const section = data.sections.find((item) => item.id === sectionId)
  const course = courseOf(section, data)
  const eligibility = checkEligibility(student, section, data)
  if (!eligibility.ok) return eligibility

  const title = sectionTitle(section, course)
  if (section.seatsLeft <= 0) {
    return { ok: false, full: true, message: `${title} is full.` }
  }

  return {
    ok: true,
    message: `Registered for ${title}.`,
    nextData: {
      ...data,
      sections: data.sections.map((item) =>
        item.id === sectionId ? { ...item, seatsLeft: item.seatsLeft - 1 } : item,
      ),
      enrollments: [
        ...data.enrollments,
        { id: ids.enrollmentId, studentId: student.id, sectionId },
      ],
    },
  }
}

/** UC-05 / FR8. Appends the student and reports the new 1-based position. */
export function buildJoinWaitlist(student, sectionId, data, ids) {
  const section = data.sections.find((item) => item.id === sectionId)
  const course = courseOf(section, data)
  const eligibility = checkEligibility(student, section, data)
  if (!eligibility.ok) return eligibility

  const title = sectionTitle(section, course)
  if (section.seatsLeft > 0) {
    return { ok: false, message: `${title} has open seats. Use Register instead of the waitlist.` }
  }

  const list = waitlistFor(sectionId, data)
  const existing = list.findIndex((entry) => entry.studentId === student.id)
  if (existing >= 0) {
    return { ok: false, message: `You are already on the waitlist (position ${existing + 1}).` }
  }
  if (list.length >= section.waitlistCap) {
    return { ok: false, message: `The waitlist is full (${section.waitlistCap} students).` }
  }

  const position = list.length + 1
  return {
    ok: true,
    position,
    message: `You joined the waitlist for ${title} at position ${position}.`,
    nextData: {
      ...data,
      waitlist: [...data.waitlist, { id: ids.waitlistId, sectionId, studentId: student.id }],
    },
  }
}

/**
 * UC-07 / FR8. Frees one seat, then walks the waitlist in order.
 * Ineligible students stay on the list. The first eligible student takes the
 * seat, and everyone else keeps their relative order so positions move up.
 */
export function planWaitlistPromotion(section, data) {
  const ordered = waitlistFor(section.id, data)
  const skipped = []

  for (const entry of ordered) {
    const student = data.students.find((item) => item.id === entry.studentId)
    const result = checkEligibility(student, section, data)
    if (!result.ok) {
      skipped.push({ name: student.name, message: result.message })
      continue
    }

    const course = courseOf(section, data)
    return {
      sectionId: section.id,
      promotedStudentId: student.id,
      promotedEntryId: entry.id,
      skipped,
      email: `Email sent to ${student.email}: you have been enrolled in ${sectionTitle(section, course)} from the waitlist.`,
    }
  }

  return { sectionId: section.id, promotedStudentId: null, skipped, email: null }
}

export function applyPromotion(data, promotion, enrollmentId) {
  if (!promotion.promotedStudentId) return data
  return {
    ...data,
    sections: data.sections.map((section) =>
      section.id === promotion.sectionId ? { ...section, seatsLeft: section.seatsLeft - 1 } : section,
    ),
    enrollments: [
      ...data.enrollments,
      {
        id: enrollmentId,
        studentId: promotion.promotedStudentId,
        sectionId: promotion.sectionId,
      },
    ],
    waitlist: data.waitlist.filter((entry) => entry.id !== promotion.promotedEntryId),
  }
}

export function buildDrop(student, sectionId, data, ids) {
  const section = data.sections.find((item) => item.id === sectionId)
  const course = courseOf(section, data)
  const term = termOf(section, data)
  const deadline = checkAddDropDeadline(term, data.today)
  if (!deadline.ok) return { ...deadline, blocked: true }

  const enrolled = data.enrollments.some(
    (entry) => entry.studentId === student.id && entry.sectionId === sectionId,
  )
  if (!enrolled) return { ok: false, message: 'You are not enrolled in this section.' }

  const opened = {
    ...data,
    sections: data.sections.map((item) =>
      item.id === sectionId ? { ...item, seatsLeft: item.seatsLeft + 1 } : item,
    ),
    enrollments: data.enrollments.filter(
      (entry) => !(entry.studentId === student.id && entry.sectionId === sectionId),
    ),
  }

  const promotion = planWaitlistPromotion(
    opened.sections.find((item) => item.id === sectionId),
    opened,
  )
  const nextData = applyPromotion(opened, promotion, ids.enrollmentId)
  const title = sectionTitle(section, course)

  return {
    ok: true,
    message: `Dropped ${title}.`,
    email: promotion.email,
    skipped: promotion.skipped,
    nextData,
  }
}
