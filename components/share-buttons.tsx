"use client"

import { Button } from "@/components/ui/button"
import { Facebook, Twitter, Linkedin, Link2, Mail } from "lucide-react"
import { useToast } from "@/hooks/use-toast"

interface ShareButtonsProps {
  title: string
  url?: string
  className?: string
}

export function ShareButtons({ title, url, className }: ShareButtonsProps) {
  const { toast } = useToast()
  const shareUrl = url || (typeof window !== "undefined" ? window.location.href : "")

  const copyToClipboard = async () => {
    try {
      await navigator.clipboard.writeText(shareUrl)
      toast({
        title: "Link gekopieerd!",
        description: "De link is naar je klembord gekopieerd.",
      })
    } catch (error) {
      toast({
        title: "Fout",
        description: "Kon link niet kopiëren.",
        variant: "destructive",
      })
    }
  }

  const shareOnFacebook = () => {
    window.open(`https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(shareUrl)}`, "_blank")
  }

  const shareOnTwitter = () => {
    window.open(
      `https://twitter.com/intent/tweet?text=${encodeURIComponent(title)}&url=${encodeURIComponent(shareUrl)}`,
      "_blank",
    )
  }

  const shareOnLinkedIn = () => {
    window.open(`https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(shareUrl)}`, "_blank")
  }

  const shareViaEmail = () => {
    window.location.href = `mailto:?subject=${encodeURIComponent(title)}&body=${encodeURIComponent(shareUrl)}`
  }

  return (
    <div className={`flex items-center gap-2 ${className}`}>
      <span className="text-sm font-semibold text-gray-700">Delen:</span>
      <Button onClick={shareOnFacebook} variant="outline" size="sm" className="hover:bg-blue-50 bg-transparent">
        <Facebook className="h-4 w-4 text-blue-600" />
      </Button>
      <Button onClick={shareOnTwitter} variant="outline" size="sm" className="hover:bg-sky-50 bg-transparent">
        <Twitter className="h-4 w-4 text-sky-500" />
      </Button>
      <Button onClick={shareOnLinkedIn} variant="outline" size="sm" className="hover:bg-blue-50 bg-transparent">
        <Linkedin className="h-4 w-4 text-blue-700" />
      </Button>
      <Button onClick={shareViaEmail} variant="outline" size="sm" className="hover:bg-gray-50 bg-transparent">
        <Mail className="h-4 w-4 text-gray-600" />
      </Button>
      <Button onClick={copyToClipboard} variant="outline" size="sm" className="hover:bg-gray-50 bg-transparent">
        <Link2 className="h-4 w-4 text-gray-600" />
      </Button>
    </div>
  )
}
