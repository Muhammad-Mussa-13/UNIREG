import { useState } from 'react'
import { Alert, Button, cardClass, Field, inputClass, PageHeader } from '../../components/ui.jsx'
import { useApp } from '../../context/AppState.jsx'
import { formatDate } from '../../logic/format.js'

function draftsFrom(terms) {
  return Object.fromEntries(
    terms.map((term) => [
      term.id,
      {
        registrationOpen: term.registrationOpen,
        registrationClose: term.registrationClose,
        addDropDeadline: term.addDropDeadline,
      },
    ]),
  )
}

export default function ManageTerms() {
  const { data, saveTerm } = useApp()
  const termsKey = data.terms
    .map((term) => `${term.id}:${term.registrationOpen}:${term.registrationClose}:${term.addDropDeadline}`)
    .join('|')
  const [drafts, setDrafts] = useState(() => draftsFrom(data.terms))
  const [syncedKey, setSyncedKey] = useState(termsKey)
  const [errors, setErrors] = useState({})

  // Reset demo data replaces the terms. Pull those dates back into the form.
  if (syncedKey !== termsKey) {
    setSyncedKey(termsKey)
    setDrafts(draftsFrom(data.terms))
  }

  function update(termId, key, value) {
    setDrafts((current) => ({ ...current, [termId]: { ...current[termId], [key]: value } }))
  }

  function save(event, termId) {
    event.preventDefault()
    const result = saveTerm(termId, drafts[termId])
    setErrors((current) => ({ ...current, [termId]: result.ok ? '' : result.message }))
  }

  return (
    <div>
      <PageHeader title="Manage Terms" chips={[{ code: 'UC-10', text: 'Manage Terms' }]} />
      <p className="mb-4 text-sm text-slate-600">
        Demo date is {formatDate(data.today)}. Move the close date before that day to block registration, or move the
        add/drop deadline before that day to block a drop.
      </p>
      <div className="grid gap-4 lg:grid-cols-2">
        {data.terms.map((term) => (
          <form key={term.id} onSubmit={(event) => save(event, term.id)} className={`${cardClass} p-4`}>
            <h2 className="text-lg font-semibold text-ink">
              {term.name}
              {term.isCurrent ? ' · current' : ''}
            </h2>
            <div className="mt-3 grid gap-3">
              <Field label="Registration open">
                <input
                  className={inputClass}
                  type="date"
                  value={drafts[term.id].registrationOpen}
                  onChange={(event) => update(term.id, 'registrationOpen', event.target.value)}
                />
              </Field>
              <Field label="Registration close">
                <input
                  className={inputClass}
                  type="date"
                  value={drafts[term.id].registrationClose}
                  onChange={(event) => update(term.id, 'registrationClose', event.target.value)}
                />
              </Field>
              <Field label="Add/drop deadline">
                <input
                  className={inputClass}
                  type="date"
                  value={drafts[term.id].addDropDeadline}
                  onChange={(event) => update(term.id, 'addDropDeadline', event.target.value)}
                />
              </Field>
            </div>
            {errors[term.id] && (
              <div className="mt-3">
                <Alert>{errors[term.id]}</Alert>
              </div>
            )}
            <Button className="mt-4" type="submit">
              Save
            </Button>
          </form>
        ))}
      </div>
    </div>
  )
}
