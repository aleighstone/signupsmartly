import {
  buildGoogleCalendarUrl,
  buildIcsFile,
  calendarInputForSignup,
  getCalendarTimes,
} from '../calendar-invite';

const base = {
  uid: 'signup-123',
  title: 'Setup crew — Fall Festival',
  location: 'Community Center, Room 2',
  description: "You're signed up for Setup crew at Fall Festival.",
  url: 'https://www.signupsmartly.com/event/abc',
};

describe('getCalendarTimes', () => {
  it('keeps the stored clock time as a floating time (no timezone shift)', () => {
    expect(getCalendarTimes('2026-12-12T09:00:00.000Z', '2026-12-12T10:30:00.000Z')).toEqual({
      allDay: false,
      start: '20261212T090000',
      end: '20261212T103000',
    });
  });

  it('treats a date-only slot (UTC midnight, no end) as all-day', () => {
    expect(getCalendarTimes('2026-12-12T00:00:00.000Z', null)).toEqual({
      allDay: true,
      start: '20261212',
      end: '20261213',
    });
  });

  it('falls back to event dates as an all-day span (end exclusive)', () => {
    expect(getCalendarTimes(null, null, '2026-12-31', '2027-01-02')).toEqual({
      allDay: true,
      start: '20261231',
      end: '20270103',
    });
  });

  it('returns null with no time and no date', () => {
    expect(getCalendarTimes(null, null, null, null)).toBeNull();
  });
});

describe('buildGoogleCalendarUrl', () => {
  it('uses floating dates without Z and is busy for timed spots', () => {
    const url = new URL(
      buildGoogleCalendarUrl({
        ...base,
        startTime: '2026-12-12T09:00:00.000Z',
        endTime: '2026-12-12T10:30:00.000Z',
      })!
    );
    expect(url.searchParams.get('dates')).toBe('20261212T090000/20261212T103000');
    expect(url.searchParams.get('text')).toBe(base.title);
    expect(url.searchParams.get('location')).toBe(base.location);
    expect(url.searchParams.get('details')).toContain(base.url);
    expect(url.searchParams.get('trp')).toBeNull();
  });

  it('marks all-day entries as available', () => {
    const url = new URL(
      buildGoogleCalendarUrl({ ...base, startTime: '2026-12-12T00:00:00.000Z', endTime: null })!
    );
    expect(url.searchParams.get('dates')).toBe('20261212/20261213');
    expect(url.searchParams.get('trp')).toBe('false');
  });
});

describe('buildIcsFile', () => {
  const now = new Date('2026-12-08T15:00:00.000Z');

  it('builds a PUBLISH event with floating times and CRLF line endings', () => {
    const ics = buildIcsFile(
      { ...base, startTime: '2026-12-12T09:00:00.000Z', endTime: '2026-12-12T10:30:00.000Z' },
      now
    )!;
    expect(ics).toContain('METHOD:PUBLISH');
    expect(ics).toContain('DTSTART:20261212T090000\r\n');
    expect(ics).toContain('DTEND:20261212T103000\r\n');
    expect(ics).toContain('TRANSP:OPAQUE');
    expect(ics).toContain('UID:signup-123@signupsmartly.com');
    expect(ics).toContain('DTSTAMP:20261208T150000Z');
    expect(ics).toContain('LOCATION:Community Center\\, Room 2');
    expect(ics.split('\r\n').every((line) => Buffer.byteLength(line) <= 75)).toBe(true);
  });

  it('marks all-day entries as free', () => {
    const ics = buildIcsFile({ ...base, startTime: '2026-12-12T00:00:00.000Z', endTime: null }, now)!;
    expect(ics).toContain('DTSTART;VALUE=DATE:20261212');
    expect(ics).toContain('DTEND;VALUE=DATE:20261213');
    expect(ics).toContain('TRANSP:TRANSPARENT');
    expect(ics).toContain('X-MICROSOFT-CDO-BUSYSTATUS:FREE');
  });

  it('returns null when there is nothing to schedule', () => {
    expect(buildIcsFile({ ...base, startTime: null, endTime: null }, now)).toBeNull();
  });
});

describe('calendarInputForSignup', () => {
  it('uses event dates (not slot times) for simple lists', () => {
    const input = calendarInputForSignup({
      signupId: 's1',
      event: { title: 'Bake Sale', signup_type: 'simple', start_date: '2026-12-12', end_date: null },
      slot: { role_name: 'Cookies', start_time: '2026-12-12T09:00:00.000Z', end_time: null },
      eventUrl: 'https://x/event/1',
    });
    expect(input.startTime).toBeNull();
    expect(input.title).toBe('Cookies — Bake Sale');
    expect(getCalendarTimes(input.startTime, input.endTime, input.startDate, input.endDate)).toEqual({
      allDay: true,
      start: '20261212',
      end: '20261213',
    });
  });
});

describe('buildGoogleCalendarUrl separator', () => {
  it('keeps a literal slash in dates even when the title contains one', () => {
    const url = buildGoogleCalendarUrl({
      ...base,
      title: 'Bake/Sale',
      startTime: '2026-12-12T09:00:00.000Z',
      endTime: '2026-12-12T10:00:00.000Z',
    })!;
    expect(url).toContain('&dates=20261212T090000/20261212T100000');
    expect(new URL(url).searchParams.get('text')).toBe('Bake/Sale');
  });
});
