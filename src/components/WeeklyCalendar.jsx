import { DAYS } from '../logic/format.js'

const START_HOUR = 8
const END_HOUR = 18
const HOUR_HEIGHT = 52

const SUBJECT_COLOR = {
  CS: 'bg-blue-700',
  MATH: 'bg-teal-700',
  ENG: 'bg-violet-700',
}

function toMinutes(time) {
  const [hour, minute] = time.split(':').map(Number)
  return hour * 60 + minute
}

export default function WeeklyCalendar({ blocks }) {
  const hours = []
  for (let hour = START_HOUR; hour < END_HOUR; hour += 1) hours.push(hour)

  return (
    <div className="overflow-x-auto">
      <div className="min-w-[720px]">
        <div className="grid grid-cols-[3.5rem_repeat(5,minmax(0,1fr))] border-b border-slate-200 text-xs font-semibold text-slate-500">
          <div />
          {DAYS.map((day) => (
            <div key={day} className="px-2 py-2">
              {day}
            </div>
          ))}
        </div>
        <div className="relative grid grid-cols-[3.5rem_repeat(5,minmax(0,1fr))]">
          <div>
            {hours.map((hour) => (
              <div key={hour} className="pr-2 text-right text-[11px] text-slate-400" style={{ height: HOUR_HEIGHT }}>
                {hour > 12 ? hour - 12 : hour} {hour >= 12 ? 'PM' : 'AM'}
              </div>
            ))}
          </div>
          {DAYS.map((day) => (
            <div key={day} className="relative border-l border-slate-100" style={{ height: hours.length * HOUR_HEIGHT }}>
              {hours.map((hour) => (
                <div key={hour} className="border-b border-slate-100" style={{ height: HOUR_HEIGHT }} />
              ))}
              {blocks
                .filter((block) => block.days.includes(day))
                .map((block) => {
                  const top = ((toMinutes(block.startTime) - START_HOUR * 60) / 60) * HOUR_HEIGHT
                  const height = ((toMinutes(block.endTime) - toMinutes(block.startTime)) / 60) * HOUR_HEIGHT
                  return (
                    <div
                      key={block.id}
                      className={`absolute inset-x-1 overflow-hidden rounded-md px-1.5 py-1 text-[11px] leading-tight text-white ${SUBJECT_COLOR[block.subject] ?? 'bg-slate-700'}`}
                      style={{ top, height: Math.max(height, 28) }}
                    >
                      <p className="font-semibold">{block.label}</p>
                      <p className="opacity-90">{block.detail}</p>
                    </div>
                  )
                })}
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
