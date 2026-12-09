import { useEffect } from 'react'
import UseCaseLabel from './UseCaseLabel.jsx'

export const inputClass =
  'w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 outline-none focus:border-brand focus:ring-2 focus:ring-blue-100'

export const cardClass = 'rounded-xl border border-slate-200 bg-white shadow-sm'

export function Button({ variant = 'primary', className = '', children, ...props }) {
  const variants = {
    primary: 'bg-brand text-white hover:bg-brand-dark',
    danger: 'bg-red-700 text-white hover:bg-red-800',
    ghost: 'border border-slate-300 bg-white text-slate-800 hover:bg-slate-50',
  }
  return (
    <button
      type="button"
      className={`inline-flex items-center justify-center rounded-lg px-3 py-2 text-sm font-semibold disabled:cursor-not-allowed disabled:opacity-50 ${variants[variant]} ${className}`}
      {...props}
    >
      {children}
    </button>
  )
}

export function Field({ label, children }) {
  return (
    <label className="block text-sm">
      <span className="mb-1 block font-medium text-slate-700">{label}</span>
      {children}
    </label>
  )
}

export function PageHeader({ title, chips = [], children }) {
  useEffect(() => {
    document.title = `${title} · UniReg`
  }, [title])

  return (
    <div className="mb-5 flex flex-wrap items-start justify-between gap-3">
      <div>
        {chips.length > 0 && (
          <div className="mb-2 flex flex-wrap gap-2">
            {chips.map((chip) => (
              <UseCaseLabel key={chip.code} code={chip.code} text={chip.text} />
            ))}
          </div>
        )}
        <h1 className="font-serif text-2xl text-ink sm:text-3xl">{title}</h1>
      </div>
      {children}
    </div>
  )
}

export function Alert({ tone = 'error', children }) {
  const tones = {
    error: 'border-red-200 bg-red-50 text-red-900',
    warning: 'border-amber-200 bg-amber-50 text-amber-950',
    info: 'border-blue-200 bg-blue-50 text-blue-900',
    success: 'border-green-200 bg-green-50 text-green-900',
  }
  return <div className={`rounded-lg border px-3 py-2 text-sm ${tones[tone]}`}>{children}</div>
}
