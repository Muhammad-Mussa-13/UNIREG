const TONES = {
  success: 'border-green-300 bg-green-50 text-green-900',
  error: 'border-red-300 bg-red-50 text-red-900',
  warning: 'border-amber-300 bg-amber-50 text-amber-950',
  info: 'border-blue-300 bg-blue-50 text-blue-900',
}

export default function ToastStack({ toasts, onDismiss }) {
  if (toasts.length === 0) return null
  return (
    <div className="fixed bottom-24 right-3 z-50 flex w-[min(100%-1.5rem,24rem)] flex-col gap-2 md:bottom-6">
      {toasts.map((toast) => (
        <button
          key={toast.id}
          type="button"
          onClick={() => onDismiss(toast.id)}
          className={`rounded-xl border px-4 py-3 text-left text-sm shadow-lg ${TONES[toast.tone]}`}
        >
          {toast.message}
        </button>
      ))}
    </div>
  )
}
