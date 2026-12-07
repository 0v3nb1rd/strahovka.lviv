'use client'

import { useEffect, useRef, useState, type ReactNode, type RefObject } from 'react'
import { createPortal } from 'react-dom'
import { useEditorState, type Editor } from '@tiptap/react'
import {
  BoldIcon,
  Heading2Icon,
  Heading3Icon,
  ImageIcon,
  ItalicIcon,
  LinkIcon,
  ListIcon,
  ListOrderedIcon,
  QuoteIcon,
  Redo2Icon,
  UnderlineIcon,
  Undo2Icon,
} from 'lucide-react'

import { isImageUrl, isLinkUrl } from './urls'

type ButtonProps = {
  label: string
  icon: ReactNode
  onClick: () => void
  pressed?: boolean
  disabled?: boolean
  buttonRef?: RefObject<HTMLButtonElement | null>
}

// aria-disabled instead of `disabled` keeps the button focusable (same as the admin users page).
const ToolButton = ({ label, icon, onClick, pressed, disabled, buttonRef }: ButtonProps) => (
  <button
    ref={buttonRef}
    type="button"
    aria-label={label}
    title={label}
    aria-pressed={pressed}
    aria-disabled={disabled || undefined}
    onClick={() => !disabled && onClick()}
    className={`btn btn-square btn-ghost btn-sm text-lg ${pressed ? 'btn-active' : ''} ${disabled ? 'opacity-40' : ''}`}
  >
    <span aria-hidden="true">{icon}</span>
  </button>
)

export function Toolbar({ editor, disabled = false }: { editor: Editor; disabled?: boolean }) {
  const state = useEditorState({
    editor,
    selector: ({ editor: e }) => ({
      h2: e.isActive('heading', { level: 2 }),
      h3: e.isActive('heading', { level: 3 }),
      bold: e.isActive('bold'),
      italic: e.isActive('italic'),
      underline: e.isActive('underline'),
      bullet: e.isActive('bulletList'),
      ordered: e.isActive('orderedList'),
      quote: e.isActive('blockquote'),
      link: e.isActive('link'),
      href: (e.getAttributes('link').href as string | undefined) ?? '',
      canUndo: e.can().undo(),
      canRedo: e.can().redo(),
    }),
  })
  const linkButton = useRef<HTMLButtonElement>(null)
  const imageButton = useRef<HTMLButtonElement>(null)
  const [dialog, setDialog] = useState<'link' | 'image' | null>(null)

  const run = (fn: (c: ReturnType<Editor['chain']>) => ReturnType<Editor['chain']>) => fn(editor.chain().focus()).run()

  return (
    <>
      <div
        role="toolbar"
        aria-label="Форматування тексту"
        className="flex flex-wrap gap-1 border-b border-black/10 p-1"
      >
        <ToolButton
          disabled={disabled}
          label="Заголовок 2"
          icon={<Heading2Icon />}
          pressed={state.h2}
          onClick={() => run((c) => c.toggleHeading({ level: 2 }))}
        />
        <ToolButton
          disabled={disabled}
          label="Заголовок 3"
          icon={<Heading3Icon />}
          pressed={state.h3}
          onClick={() => run((c) => c.toggleHeading({ level: 3 }))}
        />
        <ToolButton
          disabled={disabled}
          label="Жирний"
          icon={<BoldIcon />}
          pressed={state.bold}
          onClick={() => run((c) => c.toggleBold())}
        />
        <ToolButton
          disabled={disabled}
          label="Курсив"
          icon={<ItalicIcon />}
          pressed={state.italic}
          onClick={() => run((c) => c.toggleItalic())}
        />
        <ToolButton
          disabled={disabled}
          label="Підкреслений"
          icon={<UnderlineIcon />}
          pressed={state.underline}
          onClick={() => run((c) => c.toggleUnderline())}
        />
        <ToolButton
          disabled={disabled}
          label="Маркований список"
          icon={<ListIcon />}
          pressed={state.bullet}
          onClick={() => run((c) => c.toggleBulletList())}
        />
        <ToolButton
          disabled={disabled}
          label="Нумерований список"
          icon={<ListOrderedIcon />}
          pressed={state.ordered}
          onClick={() => run((c) => c.toggleOrderedList())}
        />
        <ToolButton
          disabled={disabled}
          label="Цитата"
          icon={<QuoteIcon />}
          pressed={state.quote}
          onClick={() => run((c) => c.toggleBlockquote())}
        />
        <ToolButton
          disabled={disabled}
          label="Посилання"
          icon={<LinkIcon />}
          pressed={state.link}
          buttonRef={linkButton}
          onClick={() => setDialog('link')}
        />
        <ToolButton
          disabled={disabled}
          label="Картинка"
          icon={<ImageIcon />}
          buttonRef={imageButton}
          onClick={() => setDialog('image')}
        />
        <ToolButton
          label="Скасувати"
          icon={<Undo2Icon />}
          disabled={disabled || !state.canUndo}
          onClick={() => run((c) => c.undo())}
        />
        <ToolButton
          label="Повторити"
          icon={<Redo2Icon />}
          disabled={disabled || !state.canRedo}
          onClick={() => run((c) => c.redo())}
        />
      </div>

      {dialog === 'link' && (
        <UrlDialog
          title="Посилання"
          fields={[
            { name: 'url', label: 'Адреса посилання', initial: state.href, placeholder: 'https://… або /contacts/' },
          ]}
          submitLabel="Застосувати"
          returnFocus={linkButton}
          onClose={() => setDialog(null)}
          onSubmit={({ url }) => {
            const chain = editor.chain().extendMarkRange('link')
            if (!url) {
              chain.unsetLink().run()
              return null
            }
            if (!isLinkUrl(url))
              return 'Адреса має починатися з https://, http://, mailto:, tel: або / (сторінка цього сайту)'
            if (editor.state.selection.empty && !editor.isActive('link')) {
              // Nothing selected: insert the address itself as the link text (setLink would only
              // arm the mark for the next typed character).
              editor
                .chain()
                .insertContent({ type: 'text', text: url, marks: [{ type: 'link', attrs: { href: url } }] })
                .run()
              return null
            }
            chain.setLink({ href: url }).run()
            return null
          }}
        />
      )}
      {dialog === 'image' && (
        <UrlDialog
          title="Картинка"
          fields={[
            { name: 'src', label: 'Адреса картинки', initial: '', placeholder: 'https://… або /photos/…' },
            { name: 'alt', label: 'Опис (alt)', initial: '', placeholder: 'Що зображено' },
          ]}
          submitLabel="Вставити"
          returnFocus={imageButton}
          onClose={() => setDialog(null)}
          onSubmit={({ src, alt }) => {
            if (!isImageUrl(src))
              return 'Адреса картинки має починатися з https://, http:// або /photos/… (файл цього сайту)'
            if (!alt) return 'Опишіть, що на картинці: це прочитають незрячі користувачі й пошуковики'
            editor.chain().setImage({ src, alt }).run()
            return null
          }}
        />
      )}
    </>
  )
}

type Field = { name: string; label: string; initial: string; placeholder: string }

/**
 * Modal form for a URL (link or image). `onSubmit` returns an error message to keep the dialog
 * open, or null to close it. Focus goes back to the toolbar button that opened it.
 * Rendered into <body>: the editor sits inside the page's own <form>, and a form inside a form is
 * invalid (React then never sees this form's submit).
 */
function UrlDialog(props: {
  title: string
  fields: Field[]
  submitLabel: string
  returnFocus: RefObject<HTMLButtonElement | null>
  onSubmit: (values: Record<string, string>) => string | null
  onClose: () => void
}) {
  const [values, setValues] = useState(() => Object.fromEntries(props.fields.map((f) => [f.name, f.initial])))
  const [error, setError] = useState<string | null>(null)

  const dialogRef = useRef<HTMLDialogElement>(null)
  // Open once on mount. (A ref callback would run on every render and reopen a just-closed dialog.)
  useEffect(() => {
    dialogRef.current?.showModal()
  }, [])

  const close = () => {
    props.onClose()
    props.returnFocus.current?.focus()
  }

  return createPortal(
    <dialog
      ref={dialogRef}
      aria-labelledby="rte-dialog-title"
      onClose={close}
      className="w-full max-w-md rounded-2xl p-6 shadow-xl backdrop:bg-black/40"
    >
      <form
        method="dialog"
        onSubmit={(e) => {
          e.preventDefault()
          // React events bubble through portals: keep this submit away from the page form.
          e.stopPropagation()
          const trimmed = Object.fromEntries(Object.entries(values).map(([k, v]) => [k, v.trim()]))
          const message = props.onSubmit(trimmed)
          if (message) setError(message)
          else (e.currentTarget.closest('dialog') as HTMLDialogElement).close()
        }}
        className="flex flex-col gap-4"
      >
        <h2 id="rte-dialog-title" className="text-lg font-bold">
          {props.title}
        </h2>
        {props.fields.map((f, i) => (
          <label key={f.name} className="flex flex-col gap-1 text-sm">
            <span>{f.label}</span>
            <input
              className="input input-sm w-full"
              value={values[f.name]}
              placeholder={f.placeholder}
              autoFocus={i === 0}
              onChange={(e) => setValues((v) => ({ ...v, [f.name]: e.target.value }))}
            />
          </label>
        ))}
        {error && (
          <p role="alert" className="text-sm text-red-600">
            {error}
          </p>
        )}
        <div className="flex justify-end gap-2">
          <button
            type="button"
            className="btn-ghost btn-sm btn"
            onClick={(e) => e.currentTarget.closest('dialog')?.close()}
          >
            Скасувати
          </button>
          <button type="submit" className="btn-primary btn-sm btn">
            {props.submitLabel}
          </button>
        </div>
      </form>
    </dialog>,
    document.body
  )
}
