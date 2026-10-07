import { ChevronDown } from 'lucide-react'
import { useEffect, useRef, useState, type ReactNode } from 'react'

interface DropdownProps {
  label: ReactNode
  /** 펼침 패널 내용. close를 호출하면 닫힌다. */
  children: (close: () => void) => ReactNode
}

/** 버튼 + 펼침 패널. 바깥을 클릭하거나 Esc를 누르면 닫힌다. */
export default function Dropdown({ label, children }: DropdownProps) {
  const [open, setOpen] = useState(false)
  const rootRef = useRef<HTMLDivElement>(null)
  const buttonRef = useRef<HTMLButtonElement>(null)

  useEffect(() => {
    if (!open) return
    const handlePointerDown = (event: PointerEvent) => {
      if (!rootRef.current?.contains(event.target as Node)) setOpen(false)
    }
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key !== 'Escape') return
      setOpen(false)
      buttonRef.current?.focus()
    }
    document.addEventListener('pointerdown', handlePointerDown)
    document.addEventListener('keydown', handleKeyDown)
    return () => {
      document.removeEventListener('pointerdown', handlePointerDown)
      document.removeEventListener('keydown', handleKeyDown)
    }
  }, [open])

  return (
    <div ref={rootRef} className="relative">
      <button
        ref={buttonRef}
        type="button"
        aria-expanded={open}
        onClick={() => setOpen((value) => !value)}
        className="flex h-12 items-center gap-2.5 rounded-lg border border-zinc-200 bg-white px-4 font-semibold hover:bg-zinc-50"
      >
        {label}
        <ChevronDown
          aria-hidden
          className={`size-4 text-zinc-500 transition-transform ${open ? 'rotate-180' : ''}`}
        />
      </button>
      {open && (
        <div className="absolute top-full left-0 z-10 mt-2 w-max rounded-lg border border-zinc-200 bg-white p-2 shadow-lg">
          {children(() => setOpen(false))}
        </div>
      )}
    </div>
  )
}
