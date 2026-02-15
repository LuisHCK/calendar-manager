'use client'

import { useState, useEffect } from 'react'
import { Event, CalendarEvent, getWeekEvents, getCountdownToNextEvent } from '@/lib/calendar-utils'
import { useUser } from '@clerk/nextjs'

export function useCalendar() {
    const [events, setEvents] = useState<Event[]>([])
    const [isLoading, setIsLoading] = useState(true)
    const { user } = useUser()

    // Load events from mock data
    useEffect(() => {
        const loadEvents = async () => {
            try {
                const response = await fetch('/data/events.json')
                const data = await response.json()
                setEvents(data.events)
            } catch (error) {
                console.error('Failed to load events:', error)
            } finally {
                setIsLoading(false)
            }
        }

        loadEvents()
    }, [])

    // Get user's events
    const filteredEvents = user ? events.filter((event) => event.userId === user.id) : events
    const userEvents = filteredEvents.length > 0 ? filteredEvents : events

    // Get this week's events
    const weekEvents = getWeekEvents(
        userEvents.map((event) => ({
            ...event,
            startDateTime: new Date(event.startTime),
            endDateTime: new Date(event.endTime),
        })),
    )

    // Get countdown to next event
    const nextEventInfo = getCountdownToNextEvent(
        userEvents.map((event) => ({
            ...event,
            startDateTime: new Date(event.startTime),
            endDateTime: new Date(event.endTime),
        })),
    )

    const addEvent = (eventData: Partial<Event>) => {
        if (!user) return

        const newEvent: Event = {
            id: `event-${Date.now()}`,
            userId: user.id,
            title: eventData.title || 'Untitled Event',
            description: eventData.description || '',
            location: eventData.location || '',
            startTime: eventData.startTime || new Date().toISOString(),
            endTime: eventData.endTime || new Date().toISOString(),
            color: eventData.color || 'blue',
        }

        setEvents([...events, newEvent])
    }

    const deleteEvent = (eventId: string) => {
        setEvents(events.filter((event) => event.id !== eventId))
    }

    const updateEvent = (eventId: string, eventData: Partial<Event>) => {
        setEvents(
            events.map((event) => (event.id === eventId ? { ...event, ...eventData } : event)),
        )
    }

    return {
        events: userEvents,
        weekEvents: weekEvents as CalendarEvent[],
        nextEventInfo,
        isLoading,
        addEvent,
        deleteEvent,
        updateEvent,
    }
}
