import { useState } from 'react'
import { Info, X } from 'lucide-react'

interface Props {
  /** The term being explained — shown as the popover title and in the aria-label. */
  label: string
  /** Short, plain-German explanation. */
  text: string
}

/**
 * Inline (i) affordance next to a field label. Tap opens a small centered
 * dialog with a short explanation; tap outside or the X closes it. Rendered
 * at z-[60] so it sits above an open Sheet (z-50). Tap-only — no hover.
 */
export function InfoHint({ label, text }: Props) {
  const [open, setOpen] = useState(false)

  return (
    <>
      <button
        type="button"
        aria-label={`Erklärung: ${label}`}
        onClick={() => setOpen(true)}
        className="inline-flex items-center justify-center p-2 -m-2 align-middle text-gray-400 hover:text-gray-600 dark:hover:text-gray-200"
      >
        <Info size={15} strokeWidth={2} />
      </button>
      {open && (
        <div
          className="fixed inset-0 z-[60] flex items-center justify-center p-6"
          role="dialog"
          aria-modal="true"
          aria-label={label}
          onClick={() => setOpen(false)}
        >
          <div className="absolute inset-0 bg-black/40 dark:bg-black/60" />
          <div
            className="relative w-full max-w-xs rounded-2xl bg-white dark:bg-[#1c1c1e] p-4 shadow-xl"
            onClick={e => e.stopPropagation()}
          >
            <div className="mb-1.5 flex items-start justify-between gap-3">
              <h3 className="text-base font-semibold">{label}</h3>
              <button
                type="button"
                onClick={() => setOpen(false)}
                aria-label="Schließen"
                className="-mr-1 -mt-1 rounded-full p-1 text-gray-400 hover:text-gray-600 dark:hover:text-gray-200"
              >
                <X size={18} />
              </button>
            </div>
            <p className="text-sm leading-relaxed text-gray-600 dark:text-gray-300">{text}</p>
          </div>
        </div>
      )}
    </>
  )
}
