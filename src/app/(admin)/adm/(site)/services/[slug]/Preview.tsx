'use client'

import { Button as AdminButton } from '@ovbi/cms/admin/ui'
import { useEffect, useRef, useState, type ReactNode } from 'react'
import { createPortal } from 'react-dom'

import { Button } from '@/components/ui/button'

// Preview of the form's current (unsaved) contents, rendered in the browser from the form state: no
// server request. The dialog sits on <body>, outside the admin, so the site's own classes (site.css)
// style it as on the public page.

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
      <AdminButton ref={opener} variant="secondary" onClick={() => setOpen(true)}>
        {label}
      </AdminButton>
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
        <Button type="button" variant="ghost" size="sm" autoFocus onClick={() => ref.current?.close()}>
          Закрити
        </Button>
      </div>
      <div className="p-4 md:p-8">{children}</div>
    </dialog>,
    document.body
  )
}
