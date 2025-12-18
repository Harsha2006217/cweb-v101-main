// Client-side analytics tracking utility

export async function trackEvent(eventType: string, eventData?: Record<string, any>) {
  try {
    const response = await fetch("/api/analytics/track", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ event_type: eventType, event_data: eventData }),
    })

    // If Supabase is not configured, fail silently
    if (!response.ok && response.status !== 500) {
      console.warn("[v0] Analytics tracking unavailable")
    }
  } catch (error) {
    // Fail silently - analytics should never break the user experience
    console.debug("[v0] Analytics tracking skipped:", error)
  }
}

export function trackPageView(page: string) {
  trackEvent("page_view", { page })
}

export function trackButtonClick(buttonName: string, location: string) {
  trackEvent("button_click", { button: buttonName, location })
}

export function trackFormSubmission(formName: string) {
  trackEvent("form_submission", { form: formName })
}

export function trackSearch(query: string, filters?: Record<string, any>) {
  trackEvent("search", { query, filters })
}

export function trackDownload(fileName: string, fileType: string) {
  trackEvent("download", { file_name: fileName, file_type: fileType })
}
