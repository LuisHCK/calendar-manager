import { startOfWeek, endOfWeek, eachDayOfInterval, format, isSameDay } from 'date-fns'

export interface EventAttendee {
    id?: string
    email: string
    name?: string | null
    status?: string | null
    isOrganizer?: boolean
}

export interface EventReminder {
    id?: string
    minutesBefore: number
    channel?: string | null
}

export interface Event {
    id: string
    userId: string
    title: string
    description?: string | null
    location?: string | null
    startTime: string
    endTime: string
    color: string
    category?: string | null
    status?: string | null
    timezone?: string | null
    isAllDay?: boolean
    recurrenceRule?: string | null
    recurrenceEndsAt?: string | null
    recurrenceExceptionDates?: string[]
    notes?: string | null
    attendees?: EventAttendee[]
    reminders?: EventReminder[]
    createdAt?: string
    updatedAt?: string
}

export interface CalendarEvent extends Event {
    startDateTime: Date
    endDateTime: Date
}

/**
 * Get the week start and end dates (Monday to Sunday)
 */
export function getWeekBounds(date: Date = new Date()) {
    const start = startOfWeek(date, { weekStartsOn: 1 }) // Monday
    const end = endOfWeek(date, { weekStartsOn: 1 }) // Sunday
    return { start, end }
}

/**
 * Get all days of the week
 */
export function getWeekDays(date: Date = new Date()) {
    const { start, end } = getWeekBounds(date)
    return eachDayOfInterval({ start, end })
}

/**
 * Get events for a specific week
 */
export function getWeekEvents(events: Event[], weekDate: Date = new Date()) {
    const { start, end } = getWeekBounds(weekDate)

    return events
        .map((event) => ({
            ...event,
            startDateTime: new Date(event.startTime),
            endDateTime: new Date(event.endTime),
        }))
        .filter((event) => {
            const eventDate = event.startDateTime
            return eventDate >= start && eventDate <= end
        })
        .sort((a, b) => a.startDateTime.getTime() - b.startDateTime.getTime())
}

/**
 * Get events for a specific day
 */
export function getDayEvents(events: CalendarEvent[], day: Date): CalendarEvent[] {
    return events.filter((event) => isSameDay(event.startDateTime, day))
}

/**
 * Format time range (e.g., "10:00 - 11:00")
 */
export function formatTimeRange(startTime: Date, endTime: Date): string {
    return `${format(startTime, 'HH:mm')} - ${format(endTime, 'HH:mm')}`
}

/**
 * Format time (e.g., "10:00")
 */
export function formatTime(date: Date): string {
    return format(date, 'HH:mm')
}

/**
 * Get countdown to next event
 */
export function getCountdownToNextEvent(events: CalendarEvent[]): {
    event: CalendarEvent | null
    timeString: string
} {
    const now = new Date()
    const futureEvents = events.filter((event) => event.startDateTime > now)

    if (futureEvents.length === 0) {
        return { event: null, timeString: 'No upcoming events' }
    }

    const nextEvent = futureEvents[0]
    const diffMs = nextEvent.startDateTime.getTime() - now.getTime()
    const diffMinutes = Math.floor(diffMs / (1000 * 60))
    const diffHours = Math.floor(diffMinutes / 60)
    const diffDays = Math.floor(diffHours / 24)

    let timeString = ''

    if (diffDays > 0) {
        timeString = `${diffDays} day${diffDays > 1 ? 's' : ''}`
    } else if (diffHours > 0) {
        const remainingMinutes = diffMinutes % 60
        timeString = `${diffHours}h ${remainingMinutes}m`
    } else {
        timeString = `${diffMinutes}m`
    }

    return { event: nextEvent, timeString }
}
