"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { ChevronRight, Home } from "lucide-react"

export function Breadcrumbs() {
  const pathname = usePathname()
  const segments = pathname.split("/").filter(Boolean)

  const breadcrumbMap: Record<string, string> = {
    admin: "Admin",
    instellingen: "Instellingen",
    docenten: "Docenten",
    aanmelden: "Aanmelden",
    programma: "Programma",
    contact: "Contact",
    planning: "Planning",
    schema: "Schema",
    export: "Export",
    content: "Content",
    emails: "Emails",
  }

  if (segments.length === 0) return null

  return (
    <nav className="flex items-center gap-2 text-sm text-gray-600 mb-6">
      <Link href="/" className="hover:text-orange-600 transition-colors flex items-center gap-1">
        <Home className="h-4 w-4" />
        Home
      </Link>
      {segments.map((segment, index) => {
        const path = `/${segments.slice(0, index + 1).join("/")}`
        const isLast = index === segments.length - 1
        const label = breadcrumbMap[segment] || segment.charAt(0).toUpperCase() + segment.slice(1)

        return (
          <div key={path} className="flex items-center gap-2">
            <ChevronRight className="h-4 w-4" />
            {isLast ? (
              <span className="font-medium text-gray-900">{label}</span>
            ) : (
              <Link href={path} className="hover:text-orange-600 transition-colors">
                {label}
              </Link>
            )}
          </div>
        )
      })}
    </nav>
  )
}
