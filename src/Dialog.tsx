import { type ReactNode, useEffect, useId, useRef } from 'react'

interface DialogProps {
  title: ReactNode
  /** Escape, or going back on Android. */
  onClose: () => void
  /** Without it, a tap outside does nothing. */
  onTapOutside?: () => void
  className?: string
  children: ReactNode
}

/** Opens as soon as it is rendered. */
export function Dialog(props: DialogProps) {
  const { title, onClose, onTapOutside, className, children } = props
  const dialog = useRef<HTMLDialogElement>(null)
  const titleId = useId()

  useEffect(() => {
    const element = dialog.current
    element?.showModal()
    return () => element?.close()
  }, [])

  return (
    <dialog
      ref={dialog}
      className={className}
      aria-labelledby={titleId}
      // The backdrop is part of the dialog, but none of what is in it.
      onClick={(event) => {
        if (event.target === event.currentTarget) onTapOutside?.()
      }}
      onCancel={(event) => {
        event.preventDefault()
        onClose()
      }}
    >
      <h2 id={titleId}>{title}</h2>
      {children}
    </dialog>
  )
}
