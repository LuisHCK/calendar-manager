'use client'

import { useState, useEffect, useCallback, useMemo } from 'react'
import {
    Event,
    CalendarEvent,
    getWeekEvents,
    getCountdownToNextEvent,
} from '@/lib/calendar-utils'
import { useUser } from '@clerk/nextjs'
import { AttendeeInput, EventPayload, ReminderInput } from '@/lib/validators/event'

const DEFAULT_EVENT_DURATION_MINUTES = 60

type EventRange = {
    start?: Date
    end?: Date
}

function parseDateTime(value?: string): Date | null {
    if (!value) return null
    const parsed = new Date(value)
    if (!isNaN(parsed.getTime())) {
        return parsed
    }

    const timeOnlyMatch = value.match(/^(\d{1,2}):(\d{2})$/)
    if (timeOnlyMatch) {
        const now = new Date()
        const hours = parseInt(timeOnlyMatch[1], 10)
        const minutes = parseInt(timeOnlyMatch[2], 10)
        now.setHours(hours, minutes, 0, 0)
        return now
    }

    return null
}

function buildPayloadFromEvent(eventData: Partial<Event>): EventPayload {
    const now = new Date()
    const start = parseDateTime(eventData.startTime) ?? now
    const end = parseDateTime(eventData.endTime) ?? new Date(start.getTime() + DEFAULT_EVENT_DURATION_MINUTES * 60 * 1000)

    const timezone =
        eventData.timezone ||
        (typeof Intl !== 'undefined' ? Intl.DateTimeFormat().resolvedOptions().timeZone : 'UTC') ||
        'UTC'

    const attendees: AttendeeInput[] | undefined = eventData.attendees?.map((attendee) => ({
        email: attendee.email,
        name: attendee.name || undefined,
        status: attendee.status as AttendeeInput['status'],
        isOrganizer: attendee.isOrganizer,
    }))

    const reminders: ReminderInput[] | undefined = eventData.reminders?.map((reminder) => ({
        minutesBefore: reminder.minutesBefore,
        channel: reminder.channel || undefined,
    }))

    return {
        title: eventData.title || 'Untitled Event',
        description: eventData.description || '',
        location: eventData.location || '',
        color: eventData.color || 'blue',
        category: eventData.category || 'general',
        status: (eventData.status as EventPayload['status']) || 'SCHEDULED',
        isAllDay: eventData.isAllDay || false,
        startTime: start.toISOString(),
        endTime: end.toISOString(),
        timezone,
        recurrenceRule: eventData.recurrenceRule || undefined,
        recurrenceEndsAt: eventData.recurrenceEndsAt || undefined,
        recurrenceExceptionDates: eventData.recurrenceExceptionDates,
        notes: eventData.notes || undefined,
        attendees,
        reminders,
    }
}

export function useCalendar() {
    const { user, isLoaded, isSignedIn } = useUser()
    const [events, setEvents] = useState<Event[]>([])
    const [isLoading, setIsLoading] = useState(true)
    const [error, setError] = useState<string | null>(null)
    const [activeWeekDate, setActiveWeekDate] = useState<Date>(new Date())

    const loadEvents = useCallback(async (range?: EventRange) => {
        if (!user || !isSignedIn) {
            setEvents([])
            setIsLoading(false)
            return
        }

        setIsLoading(true)
        try {
            const searchParams = new URLSearchParams()
            const startISO = range?.start?.toISOString()
            const endISO = range?.end?.toISOString()

            if (startISO) {
                searchParams.set('start', startISO)
            }
            if (endISO) {
                searchParams.set('end', endISO)
            }

            const query = searchParams.toString()
            const response = await fetch(`/api/events${query ? `?${query}` : ''}`)
            if (!response.ok) {
                throw new Error('Failed to load events')
            }
            const data = await response.json()
            setEvents(data.events || [])
            if (range?.start) {
                setActiveWeekDate(new Date(range.start))
            }
            setError(null)
        } catch (err) {
            console.error('Failed to load events:', err)
            setError('Failed to load events')
        } finally {
            setIsLoading(false)
        }
    }, [isSignedIn, user?.id])

    useEffect(() => {
        if (!isLoaded) return
        loadEvents()
    }, [isLoaded, loadEvents])

    const addEvent = useCallback(
        async (eventData: Partial<Event>) => {
            if (!user || !isSignedIn) {
                throw new Error('You must be signed in to create events.')
            }

            const payload = buildPayloadFromEvent(eventData)
            const response = await fetch('/api/events', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(payload),
            })

            if (!response.ok) {
                throw new Error('Failed to create event')
            }

            const { event } = await response.json()
            const typedEvent = event as Event
            setEvents((prev) => [...prev, typedEvent])
            return typedEvent
        },
        [isSignedIn, loadEvents, user],
    )

    const deleteEvent = useCallback(
        async (eventId: string) => {
            if (!eventId) return
            const response = await fetch(`/api/events/${eventId}`, { method: 'DELETE' })
            if (!response.ok) {
                throw new Error('Failed to delete event')
            }
            setEvents((prev) => prev.filter((event) => event.id !== eventId))
        },
        [],
    )

    const updateEvent = useCallback(
        async (eventId: string, eventData: Partial<Event>) => {
            const existing = events.find((event) => event.id === eventId)
            const payload = buildPayloadFromEvent({ ...existing, ...eventData })
            const response = await fetch(`/api/events/${eventId}`, {
                method: 'PATCH',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(payload),
            })

            if (!response.ok) {
                throw new Error('Failed to update event')
            }

            const { event } = await response.json()
            setEvents((prev) => prev.map((item) => (item.id === eventId ? event : item)))
            return event as Event
        },
        [events],
    )

    const memoizedEvents = useMemo(() => events, [events])

    const weekEvents = useMemo(
        () =>
            getWeekEvents(
                memoizedEvents.map((event) => ({
                    ...event,
                    startDateTime: new Date(event.startTime),
                    endDateTime: new Date(event.endTime),
                })),
                activeWeekDate,
            ) as CalendarEvent[],
        [memoizedEvents, activeWeekDate],
    )

    const nextEventInfo = useMemo(
        () =>
            getCountdownToNextEvent(
                memoizedEvents.map((event) => ({
                    ...event,
                    startDateTime: new Date(event.startTime),
                    endDateTime: new Date(event.endTime),
                })),
            ),
        [memoizedEvents],
    )

    return {
        events: memoizedEvents,
        weekEvents,
        nextEventInfo,
        isLoading,
        error,
        addEvent,
        deleteEvent,
        updateEvent,
        refresh: loadEvents,
    }
}
