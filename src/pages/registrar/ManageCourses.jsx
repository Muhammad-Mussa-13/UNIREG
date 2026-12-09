import { useState } from 'react'
import { Alert, Button, cardClass, Field, inputClass, PageHeader } from '../../components/ui.jsx'
import { useApp } from '../../context/AppState.jsx'

function blankCourse() {
  return {
    id: '',
    subject: '',
    number: '',
    name: '',
    credits: '3',
    department: '',
    description: '',
    prerequisiteIds: [],
  }
}

export default function ManageCourses() {
  const { data, saveCourse } = useApp()
  const [form, setForm] = useState(blankCourse)
  const [error, setError] = useState('')

  function edit(course) {
    setForm({
      ...course,
      credits: String(course.credits),
      prerequisiteIds: [...course.prerequisiteIds],
    })
    setError('')
  }

  function togglePrereq(courseId) {
    setForm((current) => {
      const prerequisiteIds = current.prerequisiteIds.includes(courseId)
        ? current.prerequisiteIds.filter((id) => id !== courseId)
        : [...current.prerequisiteIds, courseId]
      return { ...current, prerequisiteIds }
    })
  }

  function save(event) {
    event.preventDefault()
    const result = saveCourse(form)
    if (!result.ok) {
      setError(result.message)
      return
    }
    setError('')
    setForm(blankCourse())
  }

  return (
    <div>
      <PageHeader title="Manage Courses" chips={[{ code: 'UC-09', text: 'Manage Courses' }]} />

      <div className="grid gap-4 lg:grid-cols-[1.1fr_0.9fr]">
        <div className={`${cardClass} overflow-x-auto`}>
          <table className="w-full min-w-[520px] text-left text-sm">
            <thead className="border-b border-slate-200 text-xs uppercase tracking-wide text-slate-500">
              <tr>
                <th className="px-3 py-3 font-semibold">Course</th>
                <th className="px-3 py-3 font-semibold">Credits</th>
                <th className="px-3 py-3 font-semibold">Prerequisites</th>
                <th className="px-3 py-3" />
              </tr>
            </thead>
            <tbody>
              {data.courses.map((course) => {
                const prereqs = course.prerequisiteIds
                  .map((id) => data.courses.find((item) => item.id === id))
                  .map((item) => `${item.subject} ${item.number}`)
                  .join(', ')
                return (
                  <tr key={course.id} className="border-b border-slate-100 last:border-0">
                    <td className="px-3 py-3">
                      <p className="font-medium">
                        {course.subject} {course.number} {course.name}
                      </p>
                      <p className="text-xs text-slate-500">{course.department}</p>
                    </td>
                    <td className="px-3 py-3">{course.credits}</td>
                    <td className="px-3 py-3">{prereqs || 'None'}</td>
                    <td className="px-3 py-3 text-right">
                      <Button variant="ghost" onClick={() => edit(course)}>
                        Edit
                      </Button>
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>

        <form onSubmit={save} className={`${cardClass} p-4`}>
          <h2 className="mb-3 text-lg font-semibold text-ink">{form.id ? 'Edit course' : 'New course'}</h2>
          {error && (
            <div className="mb-3">
              <Alert>{error}</Alert>
            </div>
          )}
          <div className="grid gap-3">
            <div className="grid grid-cols-2 gap-3">
              <Field label="Subject">
                <input className={inputClass} value={form.subject} onChange={(event) => setForm({ ...form, subject: event.target.value })} />
              </Field>
              <Field label="Number">
                <input className={inputClass} value={form.number} onChange={(event) => setForm({ ...form, number: event.target.value })} />
              </Field>
            </div>
            <Field label="Name">
              <input className={inputClass} value={form.name} onChange={(event) => setForm({ ...form, name: event.target.value })} />
            </Field>
            <Field label="Credits">
              <input className={inputClass} type="number" min="1" value={form.credits} onChange={(event) => setForm({ ...form, credits: event.target.value })} />
            </Field>
            <Field label="Department">
              <input
                className={inputClass}
                value={form.department}
                onChange={(event) => setForm({ ...form, department: event.target.value })}
              />
            </Field>
            <Field label="Description">
              <textarea
                className={inputClass}
                rows={3}
                value={form.description}
                onChange={(event) => setForm({ ...form, description: event.target.value })}
              />
            </Field>
            <fieldset>
              <legend className="mb-2 text-sm font-medium text-slate-700">Prerequisites</legend>
              <div className="space-y-1">
                {data.courses
                  .filter((course) => course.id !== form.id)
                  .map((course) => (
                    <label key={course.id} className="flex items-center gap-2 text-sm">
                      <input
                        type="checkbox"
                        checked={form.prerequisiteIds.includes(course.id)}
                        onChange={() => togglePrereq(course.id)}
                      />
                      {course.subject} {course.number} {course.name}
                    </label>
                  ))}
              </div>
            </fieldset>
          </div>
          <div className="mt-4 flex gap-2">
            <Button type="submit">Save</Button>
            <Button variant="ghost" onClick={() => { setForm(blankCourse()); setError('') }}>
              Clear
            </Button>
          </div>
        </form>
      </div>
    </div>
  )
}
