/**
 * "Add to calendar" helpers for volunteer confirmation emails.
 *
 * Slot timestamps are stored as UTC ISO strings whose clock time IS the
 * organizer's intended local time (see AGENTS.md: no timezone conversion).
 * So calendar entries use *floating* times: no `Z`, no TZID. Google Calendar
 * and .ics clients then place 9:00 AM at 9:00 AM in whatever timezone the
 * volunteer's calendar uses, which matches what the signup page shows.
 */

export type CalendarEventInput = {
  /** Stable id, used for the .ics UID (signup id). */
  uid: string;
  title: string;
  startTime: string | null;
  endTime: string | null;
  /** Fallback when there is no slot start time: event-level YYYY-MM-DD dates (all-day). */
  startDate?: string | null;
  endDate?: string | null;
  location?: string | null;
  description?: string | null;
  url?: string | null;
};

type CalendarTimes =
  | { allDay: true; start: string; end: string }
  | { allDay: false; start: string; end: string };

const pad2 = (n: number) => String(n).padStart(2, '0');

function utcParts(iso: string) {
  const d = new Date(iso);
  if (isNaN(d.getTime())) return null;
  return d;
}

function ymd(d: Date): string {
  return `${d.getUTCFullYear()}${pad2(d.getUTCMonth() + 1)}${pad2(d.getUTCDate())}`;
}

function floating(d: Date): string {
  return `${ymd(d)}T${pad2(d.getUTCHours())}${pad2(d.getUTCMinutes())}${pad2(d.getUTCSeconds())}`;
}

function isUtcMidnight(d: Date): boolean {
  return (
    d.getUTCHours() === 0 &&
    d.getUTCMinutes() === 0 &&
    d.getUTCSeconds() === 0 &&
    d.getUTCMilliseconds() === 0
  );
}

/** Parse YYYY-MM-DD as integers (never `new Date("YYYY-MM-DD")`, per AGENTS.md). */
function parseYmd(value: string | null | undefined): Date | null {
  const m = value ? /^(\d{4})-(\d{2})-(\d{2})/.exec(value.trim()) : null;
  if (!m) return null;
  return new Date(Date.UTC(Number(m[1]), Number(m[2]) - 1, Number(m[3])));
}

/** All-day span from event dates; DTEND is exclusive, so end = last day + 1. */
function allDayFromDates(
  startDate: string | null | undefined,
  endDate: string | null | undefined
): CalendarTimes | null {
  const start = parseYmd(startDate);
  if (!start) return null;
  const last = parseYmd(endDate);
  const lastDay = last && last.getTime() >= start.getTime() ? last : start;
  const exclusiveEnd = new Date(lastDay.getTime() + 24 * 60 * 60 * 1000);
  return { allDay: true, start: ymd(start), end: ymd(exclusiveEnd) };
}

/**
 * Returns calendar start/end in "floating" form, or null when the slot has no
 * usable start time. Date-only slots (UTC midnight, no end) become all-day.
 */
export function getCalendarTimes(
  startTime: string | null,
  endTime: string | null,
  startDate?: string | null,
  endDate?: string | null
): CalendarTimes | null {
  if (!startTime) return allDayFromDates(startDate, endDate);
  const start = utcParts(startTime);
  if (!start) return null;
  const end = endTime ? utcParts(endTime) : null;

  if (!end && isUtcMidnight(start)) {
    const next = new Date(start.getTime() + 24 * 60 * 60 * 1000);
    return { allDay: true, start: ymd(start), end: ymd(next) };
  }

  // Missing/invalid or backwards end: keep the stored start, zero-length event.
  const safeEnd = end && end.getTime() >= start.getTime() ? end : start;
  return { allDay: false, start: floating(start), end: floating(safeEnd) };
}

function descriptionText(input: CalendarEventInput): string {
  return [input.description?.trim(), input.url ? `Signup details: ${input.url}` : '']
    .filter(Boolean)
    .join('\n\n');
}

export function buildGoogleCalendarUrl(input: CalendarEventInput): string | null {
  const times = getCalendarTimes(input.startTime, input.endTime, input.startDate, input.endDate);
  if (!times) return null;
  const params = new URLSearchParams({ action: 'TEMPLATE', text: input.title });
  const details = descriptionText(input);
  if (details) params.set('details', details);
  if (input.location?.trim()) params.set('location', input.location.trim());
  // All-day entries are placeholders: show as available, not busy.
  if (times.allDay) params.set('trp', 'false');
  // `dates` is appended by hand so the start/end separator stays a literal slash,
  // as in Google's own links (values are digits/T only, so no escaping needed).
  return `https://calendar.google.com/calendar/render?${params.toString()}&dates=${times.start}/${times.end}`;
}

/** RFC 5545 TEXT escaping. */
function icsEscape(text: string): string {
  return text
    .replace(/\\/g, '\\\\')
    .replace(/;/g, '\\;')
    .replace(/,/g, '\\,')
    .replace(/\r\n|\r|\n/g, '\\n');
}

/** Fold content lines to 75 octets (RFC 5545 §3.1), without splitting UTF-8 characters. */
function foldLine(line: string): string {
  const out: string[] = [];
  let current = '';
  let bytes = 0;
  for (const ch of line) {
    const len = Buffer.byteLength(ch, 'utf8');
    const limit = out.length === 0 ? 75 : 74; // continuation lines start with a space
    if (bytes + len > limit) {
      out.push(current);
      current = '';
      bytes = 0;
    }
    current += ch;
    bytes += len;
  }
  out.push(current);
  return out.join('\r\n ');
}

function utcStamp(d: Date): string {
  return `${floating(d)}Z`;
}

/**
 * Builds a METHOD:PUBLISH .ics file (an "add this event" file, not a meeting
 * invite, so mail apps don't show Accept/Decline). Returns null without a start time.
 */
export function buildIcsFile(input: CalendarEventInput, now: Date = new Date()): string | null {
  const times = getCalendarTimes(input.startTime, input.endTime, input.startDate, input.endDate);
  if (!times) return null;

  const dateLines = times.allDay
    ? [`DTSTART;VALUE=DATE:${times.start}`, `DTEND;VALUE=DATE:${times.end}`]
    : [`DTSTART:${times.start}`, `DTEND:${times.end}`];

  const details = descriptionText(input);
  const lines = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//SignupSmartly//Signup Confirmation//EN',
    'CALSCALE:GREGORIAN',
    'METHOD:PUBLISH',
    'BEGIN:VEVENT',
    `UID:${input.uid}@signupsmartly.com`,
    `DTSTAMP:${utcStamp(now)}`,
    ...dateLines,
    // All-day entries are placeholders: mark as free (standard + Outlook).
    ...(times.allDay
      ? ['TRANSP:TRANSPARENT', 'X-MICROSOFT-CDO-BUSYSTATUS:FREE']
      : ['TRANSP:OPAQUE']),
    `SUMMARY:${icsEscape(input.title)}`,
    input.location?.trim() ? `LOCATION:${icsEscape(input.location.trim())}` : '',
    details ? `DESCRIPTION:${icsEscape(details)}` : '',
    input.url ? `URL:${input.url}` : '',
    'END:VEVENT',
    'END:VCALENDAR',
  ].filter(Boolean);

  return lines.map(foldLine).join('\r\n') + '\r\n';
}

/** Shared mapping used by the confirmation page button and the confirmation email. */
export function calendarInputForSignup(params: {
  signupId: string;
  event: {
    title: string;
    location?: string | null;
    start_date?: string | null;
    end_date?: string | null;
    signup_type?: string | null;
  };
  slot: { role_name: string; start_time?: string | null; end_time?: string | null };
  eventUrl: string;
}): CalendarEventInput {
  const { signupId, event, slot, eventUrl } = params;
  const isSimple = event.signup_type === 'simple';
  return {
    uid: signupId,
    title: `${slot.role_name} — ${event.title}`,
    startTime: isSimple ? null : slot.start_time ?? null,
    endTime: isSimple ? null : slot.end_time ?? null,
    startDate: event.start_date ?? null,
    endDate: event.end_date ?? null,
    location: event.location ?? null,
    description: `You're signed up for ${slot.role_name} at ${event.title}.`,
    url: eventUrl,
  };
}
