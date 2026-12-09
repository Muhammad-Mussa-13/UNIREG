const STYLES = {
  Open: 'bg-green-100 text-green-800 ring-green-200',
  Full: 'bg-red-100 text-red-800 ring-red-200',
  Waitlisted: 'bg-amber-100 text-amber-950 ring-amber-200',
  Registered: 'bg-blue-100 text-blue-800 ring-blue-200',
}

export default function StatusBadge({ status, detail }) {
  const label = detail ? `${status} · ${detail}` : status
  return (
    <span className={`inline-flex rounded-full px-2.5 py-1 text-xs font-semibold ring-1 ${STYLES[status]}`}>
      {label}
    </span>
  )
}

export function StatusLegend() {
  return (
    <div className="flex flex-wrap gap-2">
      <StatusBadge status="Open" />
      <StatusBadge status="Full" />
      <StatusBadge status="Waitlisted" />
      <StatusBadge status="Registered" />
    </div>
  )
}
