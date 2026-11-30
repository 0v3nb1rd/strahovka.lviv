'use client'

import { useEffect } from 'react'
import { EditorContent, useEditor } from '@tiptap/react'
import StarterKit from '@tiptap/starter-kit'
import Image from '@tiptap/extension-image'

import { Toolbar } from './Toolbar'
import { isImageUrl } from './urls'

// Pasted or stored images only with an address the site can show: a Word paste brings file://
// pictures, which would stay as empty frames (sanitizeRich drops them on save anyway).
const SiteImage = Image.extend({
  parseHTML() {
    return [{ tag: 'img[src]', getAttrs: (el) => (isImageUrl(el.getAttribute('src') ?? '') ? null : false) }]
  },
})

type Props = {
  /** Initial HTML. Later changes of `value` are not applied: remount (`key`) to load new content. */
  value: string
  /** Current HTML; '' when the document is empty. */
  onChange: (html: string) => void
  /** id of the visible label of this field. */
  labelledBy: string
  /** No typing and no toolbar while true (the form is being saved). */
  readOnly?: boolean
}

// Rich text for service (and later article) bodies. Only what `sanitizeRich` keeps and the site
// styles (`.content` in globals.scss): headings 2–3, bold/italic/underline, lists, quote, links,
// images by URL. No colours, fonts, tables or code — pasted formatting outside this schema is dropped.
export function RichTextEditor({ value, onChange, labelledBy, readOnly = false }: Props) {
  const editor = useEditor({
    immediatelyRender: false, // rendered on the server first (App Router)
    extensions: [
      StarterKit.configure({
        heading: { levels: [2, 3] },
        code: false,
        codeBlock: false,
        horizontalRule: false,
        strike: false,
        link: {
          openOnClick: false,
          autolink: true,
          protocols: ['http', 'https', 'mailto', 'tel'],
          // Links open in the same tab; `sanitizeRich` adds noopener if a `_blank` ever appears.
          HTMLAttributes: { target: null, rel: null },
        },
      }),
      SiteImage.configure({ allowBase64: false }),
    ],
    content: value,
    editorProps: {
      attributes: {
        class: 'content min-h-[16rem] px-4 py-3 text-lg text-black/60 focus:outline-none',
        role: 'textbox',
        'aria-multiline': 'true',
        'aria-labelledby': labelledBy,
      },
    },
    // Without the empty paragraphs Tiptap keeps at the end (trailingNode: room to type after a list
    // or quote), which would add blank space on the page.
    onUpdate: ({ editor }) => onChange(editor.isEmpty ? '' : editor.getHTML().replace(/(<p><\/p>)+$/, '')),
  })

  useEffect(() => {
    editor?.setEditable(!readOnly, false) // false: not an edit, no onUpdate
  }, [editor, readOnly])

  return (
    <div className="rounded-2xl border border-black/20 bg-white focus-within:border-primary">
      {/* Mounted only once the editor exists: useEditorState keeps its first (null) result until a transaction. */}
      {editor ? (
        <Toolbar editor={editor} disabled={readOnly} />
      ) : (
        <div className="h-12 border-b border-black/10" aria-hidden="true" />
      )}
      <EditorContent editor={editor} />
    </div>
  )
}
