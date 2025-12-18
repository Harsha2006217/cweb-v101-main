"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { Button } from "@/components/ui/button"
import { ButtonDropdown } from "@/components/ui/button-dropdown"
import { Menu, X, ChevronDown } from "lucide-react"
import { useState } from "react"

export function Navigation() {
  const pathname = usePathname()
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
  const [mobileAanmeldenOpen, setMobileAanmeldenOpen] = useState(false)

  const links = [
    // aanmelden is een dropdown geworden
    { href: "/contact", label: "Contact" },
    { href: "/bronnen", label: "Bronnen" },
    { href: "/programma", label: "Programma" },
  ]

  return (
    <nav className="sticky top-0 z-50 bg-white border-b-4 border-pink-500 shadow-lg">
      <div className="max-w-7xl mx-auto px-4">
        <div className="flex items-center justify-between h-20">
          <Link href="https://cultureleintroweek.nl/" className="text-2xl font-black flex items-center gap-2">
            <span className="text-black hover:text-purple-900 transition-colors">Culturele INTROWEEK</span>
          </Link>

          {/* Desktop Navigation */}
          <div className="hidden md:flex items-center gap-2">
            {/* Home Button */}
            <Button
              key="home"
              asChild
              variant={pathname === "https://cultureleintroweek.nl/" ? "default" : "ghost"}
              className={
                pathname === "/"
                  ? "bg-pink-500 hover:bg-pink-600 text-white hover:text-white font-bold"
                  : "font-bold hover:bg-pink-50 "
              }
            >
              <Link href="https://cultureleintroweek.nl/">Home</Link>
            </Button>
            {/* Aanmelden Dropdown */}
            <ButtonDropdown
              label="Aanmelden"
              options={[
                { href: "/instellingen/aanmelden", label: "Organisaties" },
                { href: "/docenten/aanmelden", label: "Docenten / Klassen" },
              ]}
              active={
                pathname === "/instellingen/aanmelden" || pathname === "/docenten/aanmelden"
              }
            />
            {/* links  */}
            {links.map((link) => (
              <Button
                key={link.href}
                asChild
                variant={pathname === link.href ? "default" : "ghost"}
                className={
                  pathname === link.href
                    ? "bg-pink-500 hover:bg-pink-600 text-white font-bold"
                    : "font-bold hover:bg-pink-50"
                }
              >
                <Link href={link.href}>{link.label}</Link>
              </Button>
            ))}

          </div>

          {/* Mobile Menu Button */}
          <Button variant="ghost" size="icon" className="md:hidden" onClick={() => setMobileMenuOpen(!mobileMenuOpen)}>
            {mobileMenuOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
          </Button>
        </div>

        {/* Mobile Navigation */}
        {mobileMenuOpen && (
          <div className="md:hidden py-4 space-y-2">
            <div className="pt-1 border-t border-gray-100">
              <Button
                onClick={() => setMobileAanmeldenOpen((s) => !s)}
                variant={mobileAanmeldenOpen ? "default" : "ghost"}
                className={`w-full justify-between ${
                  mobileAanmeldenOpen
                    ? "bg-pink-500 hover:bg-pink-600 text-white font-bold"
                    : "font-bold hover:bg-pink-50"
                }`}
              >
                <span className="text-left">Aanmelden</span>
                <ChevronDown
                  className={`h-4 w-4 transition-transform ${mobileAanmeldenOpen ? "rotate-180" : ""}`}
                />
              </Button>

              <div
                className={
                  "overflow-hidden transition-all duration-200 ease-out " +
                  (mobileAanmeldenOpen ? "max-h-40 opacity-100" : "max-h-0 opacity-0")
                }
              >
                <div className="space-y-1 pl-3 mt-1">
                  {[
                    { href: "/instellingen/aanmelden", label: "Organisaties" },
                    { href: "/docenten/aanmelden", label: "Docenten / Klassen" },
                  ].map((o) => (
                    <Button
                      key={o.href}
                      asChild
                      variant={pathname === o.href ? "default" : "ghost"}
                      className={`w-full justify-start pl-4 ${
                        pathname === o.href
                          ? "bg-pink-500 hover:bg-pink-600 text-white font-bold"
                          : "font-bold hover:bg-pink-50"
                      }`}
                      onClick={() => {
                        setMobileMenuOpen(false)
                        setMobileAanmeldenOpen(false)
                      }}
                    >
                      <Link href={o.href}>{o.label}</Link>
                    </Button>
                  ))}
                </div>
              </div>
            </div>

            {links.map((link) => (
              <Button
                key={link.href}
                asChild
                variant={pathname === link.href ? "default" : "ghost"}
                className={`w-full justify-start ${
                  pathname === link.href
                    ? "bg-pink-500 hover:bg-pink-600 text-white font-bold"
                    : "font-bold hover:bg-pink-50"
                }`}
                onClick={() => setMobileMenuOpen(false)}
              >
                <Link href={link.href}>{link.label}</Link>
              </Button>
            ))}
          </div>
        )}
      </div>
    </nav>
  )
}