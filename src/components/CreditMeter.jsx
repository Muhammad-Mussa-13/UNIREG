import { CREDIT_LIMIT } from '../logic/registrationRules.js'

export default function CreditMeter({ credits, limit = CREDIT_LIMIT }) {
  const width = Math.min(100, Math.round((credits / limit) * 100))
  const bar = credits > limit ? 'bg-red-600' : credits >= 15 ? 'bg-amber-500' : 'bg-green-600'

  return (
    <div>
      <div className="mb-1 flex items-baseline justify-between gap-3">
        <span className="text-sm font-medium text-slate-600">Credit meter</span>
        <span className="text-lg font-semibold text-ink">
          {credits} / {limit} credits
        </span>
      </div>
      <div
        className="h-3 overflow-hidden rounded-full bg-slate-200"
        role="meter"
        aria-valuemin={0}
        aria-valuenow={credits}
        aria-valuemax={limit}
        aria-label={`${credits} of ${limit} credits`}
      >
        <div className={`h-full ${bar}`} style={{ width: `${width}%` }} />
      </div>
    </div>
  )
}
