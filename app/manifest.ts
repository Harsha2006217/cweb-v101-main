import type { MetadataRoute } from "next"

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Culturele INTROWEEK MBO 2026",
    short_name: "INTROWEEK MBO",
    description:
      "Meer dan 60 culturele instellingen openen hun deuren voor alle mbo-studenten in Amsterdam. 31 augustus - 4 september 2026.",
    start_url: "/",
    display: "standalone",
    background_color: "#8a8a8a",
    theme_color: "#8a8a8a",
    icons: [
      {
        "src": "/icons/web-app-manifest-192x192.png",
        "sizes": "192x192",
        "type": "image/png",
        "purpose": "maskable"
      },
      {
        "src": "/icons/web-app-manifest-512x512.png",
        "sizes": "512x512",
        "type": "image/png",
        "purpose": "maskable"
      }
    ],
  }
}
