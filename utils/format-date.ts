// Amharic (am-ET) date/time formatting in the app time zone (APP_TIMEZONE
// defaults to Africa/Addis_Ababa). Client-safe: do not read process.env here.
// Uses the Gregorian calendar, matching how schedule dates are stored.
const LOCALE = "am-ET"
export const APP_TIME_ZONE = "Africa/Addis_Ababa"

type DateInput = Date | string | number

function fmt(date: DateInput, options: Intl.DateTimeFormatOptions): string {
  const d = new Date(date)
  if (Number.isNaN(d.getTime())) return ""
  return d.toLocaleDateString(LOCALE, { timeZone: APP_TIME_ZONE, ...options })
}

/** "ዲሴም 6" */
export const formatMonthDay = (date: DateInput) => fmt(date, { month: "short", day: "numeric" })

/** "እሑድ" */
export const formatWeekday = (date: DateInput) => fmt(date, { weekday: "long" })

/** "6 ዲሴም 2026" */
export const formatDate = (date: DateInput) =>
  fmt(date, { day: "numeric", month: "short", year: "numeric" })

/** "እሑድ 6 ዲሴም 2026" */
export const formatDateWithWeekday = (date: DateInput) =>
  fmt(date, { weekday: "long", day: "numeric", month: "short", year: "numeric" })

/** "ዲሴም" (short month, for date badges) */
export const formatMonthShort = (date: DateInput) => fmt(date, { month: "short" })

/** Day of month, "6" */
export const formatDay = (date: DateInput) => fmt(date, { day: "numeric" })

/** "12:00 ከሰዓት" */
export function formatTime(date: DateInput): string {
  const d = new Date(date)
  if (Number.isNaN(d.getTime())) return ""
  return d.toLocaleTimeString(LOCALE, { timeZone: APP_TIME_ZONE, hour: "numeric", minute: "2-digit" })
}

/** "እሑድ 12:00 ከሰዓት" */
export const formatWeekdayTime = (date: DateInput) => `${formatWeekday(date)} ${formatTime(date)}`
