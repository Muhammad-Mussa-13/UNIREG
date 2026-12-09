import { createContext, useContext, useRef, useState } from 'react'
import { initialData, registrarAccount } from '../data/mockData.js'
import { buildNewSection } from '../logic/scheduleConflicts.js'
import {
  buildDrop,
  buildJoinWaitlist,
  buildRegistration,
  checkAddDropDeadline,
} from '../logic/registrationRules.js'

const AppContext = createContext(null)

export function useApp() {
  return useContext(AppContext)
}

function cloneData() {
  return structuredClone(initialData)
}

/**
 * One shared copy of the catalog. Pages call the actions below and render
 * the message that comes back. They do not re-implement the rules.
 */
export default function AppStateProvider({ children }) {
  const [data, setData] = useState(cloneData)
  const [session, setSession] = useState(null)
  const [toasts, setToasts] = useState([])
  const idRef = useRef(100)

  function nextId(prefix) {
    idRef.current += 1
    return `${prefix}-${idRef.current}`
  }

  function pushToast(message, tone = 'info') {
    const id = nextId('toast')
    setToasts((current) => [...current, { id, message, tone }])
    window.setTimeout(() => {
      setToasts((current) => current.filter((toast) => toast.id !== id))
    }, 8000)
  }

  function dismissToast(id) {
    setToasts((current) => current.filter((toast) => toast.id !== id))
  }

  function applyResult(result, { toastOnError = false } = {}) {
    if (result.nextData) setData(result.nextData)
    if (result.ok) pushToast(result.message, 'success')
    else if (toastOnError && result.message) pushToast(result.message, 'error')
    if (result.skipped?.length) {
      const summary = result.skipped.map((item) => `${item.name} was skipped: ${item.message}`).join(' ')
      pushToast(summary, 'warning')
    }
    if (result.email) pushToast(result.email, 'info')
    return result
  }

  // Any password is accepted. The persona picks which student or instructor records load.
  function signIn({ role, personId }) {
    if (role === 'registrar') {
      setSession({ role, personId: null, name: registrarAccount.name, email: registrarAccount.email })
      return
    }
    const people = role === 'student' ? data.students : data.instructors
    const person = people.find((item) => item.id === personId)
    setSession({ role, personId: person.id, name: person.name, email: person.email })
  }

  function signOut() {
    setSession(null)
  }

  function resetDemo() {
    setData(cloneData())
    pushToast('Demo data restored.', 'info')
  }

  const currentStudent =
    session?.role === 'student' ? data.students.find((student) => student.id === session.personId) : null
  const currentInstructor =
    session?.role === 'instructor'
      ? data.instructors.find((instructor) => instructor.id === session.personId)
      : null
  const currentTerm = data.terms.find((term) => term.isCurrent) ?? data.terms[0]

  function register(sectionId) {
    return applyResult(buildRegistration(currentStudent, sectionId, data, { enrollmentId: nextId('e') }))
  }

  function joinWaitlist(sectionId) {
    return applyResult(
      buildJoinWaitlist(currentStudent, sectionId, data, { waitlistId: nextId('w') }),
    )
  }

  function drop(sectionId) {
    return applyResult(buildDrop(currentStudent, sectionId, data, { enrollmentId: nextId('e') }))
  }

  function describeDrop(sectionId) {
    const section = data.sections.find((item) => item.id === sectionId)
    const term = data.terms.find((item) => item.id === section.termId)
    return checkAddDropDeadline(term, data.today)
  }

  function addSection(candidate) {
    return applyResult(buildNewSection(candidate, data, nextId('s')), { toastOnError: true })
  }

  function saveCourse(course) {
    const name = course.name.trim()
    const subject = course.subject.trim().toUpperCase()
    const number = course.number.trim()
    const credits = Number(course.credits)
    if (!subject || !number || !name) {
      return { ok: false, message: 'Subject, number, and name are required.' }
    }
    if (!Number.isInteger(credits) || credits < 1) {
      return { ok: false, message: 'Credits must be a whole number of at least 1.' }
    }
    if (course.prerequisiteIds.includes(course.id)) {
      return { ok: false, message: 'A course cannot be its own prerequisite.' }
    }

    const duplicate = data.courses.find(
      (item) => item.subject === subject && item.number === number && item.id !== course.id,
    )
    if (duplicate) {
      return { ok: false, message: `${subject} ${number} already exists.` }
    }

    const saved = {
      id: course.id || nextId('course'),
      subject,
      number,
      name,
      credits,
      department: course.department.trim() || subject,
      description: course.description.trim(),
      prerequisiteIds: course.prerequisiteIds.filter((id) => id !== course.id),
    }
    const exists = data.courses.some((item) => item.id === saved.id)
    const courses = exists
      ? data.courses.map((item) => (item.id === saved.id ? saved : item))
      : [...data.courses, saved]

    setData({ ...data, courses })
    const message = `Saved ${subject} ${number} ${name}.`
    pushToast(message, 'success')
    return { ok: true, message, courseId: saved.id }
  }

  function saveTerm(termId, dates) {
    if (!dates.registrationOpen || !dates.registrationClose || !dates.addDropDeadline) {
      return { ok: false, message: 'All three dates are required.' }
    }
    if (dates.registrationOpen > dates.registrationClose) {
      return { ok: false, message: 'Registration close must be on or after the open date.' }
    }
    setData({
      ...data,
      terms: data.terms.map((term) => (term.id === termId ? { ...term, ...dates } : term)),
    })
    const message = 'Saved term dates.'
    pushToast(message, 'success')
    return { ok: true, message }
  }

  function placeHold(hold) {
    const type = hold.type.trim()
    const contact = hold.contact.trim()
    if (!hold.studentId || !type || !contact) {
      return { ok: false, message: 'Choose a student and enter the hold type and contact.' }
    }
    setData({
      ...data,
      holds: [...data.holds, { id: nextId('hold'), studentId: hold.studentId, type, contact }],
    })
    const message = 'Hold placed.'
    pushToast(message, 'success')
    return { ok: true, message }
  }

  function removeHold(holdId) {
    setData({ ...data, holds: data.holds.filter((hold) => hold.id !== holdId) })
    pushToast('Hold removed.', 'success')
  }

  function grantOverride(studentId, courseId) {
    if (!studentId || !courseId) {
      return { ok: false, message: 'Choose a student and a course.' }
    }
    const exists = data.overrides.some(
      (override) => override.studentId === studentId && override.courseId === courseId,
    )
    if (exists) return { ok: false, message: 'That override is already granted.' }
    setData({
      ...data,
      overrides: [...data.overrides, { id: nextId('override'), studentId, courseId }],
    })
    const message = 'Prerequisite override granted. It is used the next time registration checks run.'
    pushToast(message, 'success')
    return { ok: true, message }
  }

  function removeOverride(overrideId) {
    setData({ ...data, overrides: data.overrides.filter((override) => override.id !== overrideId) })
    pushToast('Override removed.', 'success')
  }

  const value = {
    data,
    session,
    toasts,
    dismissToast,
    signIn,
    signOut,
    resetDemo,
    register,
    joinWaitlist,
    drop,
    describeDrop,
    addSection,
    saveCourse,
    saveTerm,
    placeHold,
    removeHold,
    grantOverride,
    removeOverride,
    currentStudent,
    currentInstructor,
    currentTerm,
  }

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>
}
