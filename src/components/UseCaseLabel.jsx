// Small chip so a presenter can point at the use case or requirement for this screen.
export default function UseCaseLabel({ code, text }) {
  return (
    <span className="inline-flex items-center gap-1.5 rounded-full bg-slate-100 px-2.5 py-1 text-xs font-medium text-slate-600 ring-1 ring-slate-200">
      <span className="font-semibold text-brand">{code}</span>
      {text}
    </span>
  )
}
