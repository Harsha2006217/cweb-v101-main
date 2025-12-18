"use client"

import Link from "next/link"
import { useEffect, useRef, useState } from "react"
import { Button } from "@/components/ui/button"
import { ChevronDown } from "lucide-react"

export function ButtonDropdown({
  label,
  options,
  active,
}: {
  label: string
  options: { href: string; label: string }[]
  active?: boolean
}) {
  const [open, setOpen] = useState(false)
  const ref = useRef<HTMLDivElement | null>(null)

  useEffect(() => {
    function onDocClick(e: MouseEvent) {
      if (ref.current && !ref.current.contains(e.target as Node)) {
        setOpen(false)
      }
    }

    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape") setOpen(false)
    }

    document.addEventListener("click", onDocClick)
    document.addEventListener("keydown", onKey)
    return () => {
      document.removeEventListener("click", onDocClick)
      document.removeEventListener("keydown", onKey)
    }
  }, [])

  return (
    <div ref={ref} className="relative">
      <Button
        onClick={() => setOpen((s) => !s)}
        variant={active ? "default" : "ghost"}
        className={
          active ? "bg-pink-500 hover:bg-pink-600 text-white font-bold" : "font-bold hover:bg-pink-50"
        }
      >
        {label}
        <ChevronDown
          className={`h-4 w-4 transition-transform ${open ? "rotate-180" : ""}`}
        />
      </Button>

      {open && (
        <div className="absolute right-0 mt-2 w-56 bg-white border rounded shadow-md z-50">
          <div className="py-1">
            {options.map((o) => (
              <Link
                key={o.href}
                href={o.href}
                onClick={() => setOpen(false)}
                className="block px-4 py-2 text-sm text-gray-700 hover:bg-pink-50 font-bold"
              >
                {o.label} 
              </Link>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}