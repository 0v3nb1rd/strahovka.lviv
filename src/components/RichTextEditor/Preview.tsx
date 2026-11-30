'use client'

import { useEffect, useRef, useState, type ReactNode } from 'react'
import { createPortal } from 'react-dom'

// Preview of the form's current (unsaved) contents, rendered in the browser from the form state:
// no server request. The site decides what the page looks like (`children`); the package gives
// the dialog and the rich-text block with the shared `.content` styles.

/** HTML from the editor with the same `.content` styles as the public page. */
export function RichTextContent({ html, className = '' }: { html: string; className?: string }) {
  // The HTML is the editor's own output (its schema drops anything else) or text that was
  // cleaned with sanitizeRich when it was saved; it is shown only to the staff member editing it.
  return <div className={`content ${className}`} dangerouslySetInnerHTML={{ __html: html }} />
}

/** «Переглянути» button and a full-size dialog; `children` is rendered only while it is open. */
export function PreviewButton({ children, label = 'Переглянути' }: { children: () => ReactNode; label?: string }) {
  const [open, setOpen] = useState(false)
  const opener = useRef<HTMLButtonElement>(null)
  return (
    <>
      <button ref={opener} type="button" className="btn-outline btn" onClick={() => setOpen(true)}>
        {label}
      </button>
      {open && (
        <PreviewDialog
          onClose={() => {
            setOpen(false)
            opener.current?.focus()
          }}
        >
          {children()}
        </PreviewDialog>
      )}
    </>
  )
}

function PreviewDialog({ children, onClose }: { children: ReactNode; onClose: () => void }) {
  const ref = useRef<HTMLDialogElement>(null)
  useEffect(() => {
    ref.current?.showModal()
  }, [])
  // Rendered into <body>: the button sits inside the page's <form>.
  return createPortal(
    <dialog
      ref={ref}
      aria-labelledby="rte-preview-title"
      onClose={onClose}
      className="h-[90vh] w-full max-w-5xl rounded-2xl bg-[#f6f5f4] p-0 shadow-xl backdrop:bg-black/40"
    >
      <div className="sticky top-0 z-10 flex items-center justify-between gap-2 border-b border-black/10 bg-white px-4 py-2">
        <h2 id="rte-preview-title" className="text-sm font-semibold">
          Попередній перегляд — незбережені зміни теж показано
        </h2>
        <button type="button" className="btn-ghost btn-sm btn" autoFocus onClick={() => ref.current?.close()}>
          Закрити
        </button>
      </div>
      <div className="p-4 md:p-8">{children}</div>
    </dialog>,
    document.body
  )
}
