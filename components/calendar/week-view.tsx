'use client'

import { useMemo, useState, useCallback } from 'react'
import { format, addWeeks, subWeeks } from 'date-fns'

import { getWeekDays, getWeekBounds, CalendarEvent } from '@/lib/calendar-utils'
import { Button } from '@/components/ui/button'
import { IconChevronLeft, IconChevronRight } from '@tabler/icons-react'
import { EventCard } from './event-card'
import { useCalendarContext } from '@/context/calendar-context'

interface WeekViewProps {
    onAddEvent?: () => void
    onEditEvent?: (event: CalendarEvent) => void
    onDeleteEvent?: (eventId: string) => void
}

export function WeekView({ onEditEvent, onDeleteEvent }: WeekViewProps = {}) {
    const { weekEvents, refresh: refreshEvents } = useCalendarContext()
    const [currentDate, setCurrentDate] = useState(new Date())
    const weekDays = getWeekDays(currentDate)

    const eventsByDay = useMemo(
        () =>
            weekDays.map((day) => ({
                day,
                events: weekEvents.filter((event) => {
                    const eventDate = new Date(event.startTime)
                    return (
                        eventDate.getDate() === day.getDate() &&
                        eventDate.getMonth() === day.getMonth() &&
                        eventDate.getFullYear() === day.getFullYear()
                    )
                }),
            })),
        [weekDays, weekEvents],
    )

    const updateWeek = useCallback(
        (getNextDate: (date: Date) => Date) => {
            setCurrentDate((prev) => {
                const nextDate = getNextDate(prev)
                const { start, end } = getWeekBounds(nextDate)
                refreshEvents({ start, end })
                return nextDate
            })
        },
        [refreshEvents],
    )

    const goToPreviousWeek = () => updateWeek((date) => subWeeks(date, 1))
    const goToNextWeek = () => updateWeek((date) => addWeeks(date, 1))
    const goToToday = () => updateWeek(() => new Date())

    return (
        <div className="space-y-4">
            {/* Header */}
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                <div>
                    <h2 className="text-2xl font-bold">
                        Week of {format(weekDays[0], 'MMM d')} -{' '}
                        {format(weekDays[6], 'MMM d, yyyy')}
                    </h2>
                    <p className="text-sm text-muted-foreground mt-1">
                        {weekEvents.length} event{weekEvents.length !== 1 ? 's' : ''} this week
                    </p>
                </div>
                <div className="flex gap-2">
                    <Button variant="outline" size="sm" onClick={goToPreviousWeek}>
                        <IconChevronLeft className="h-4 w-4" />
                    </Button>
                    <Button variant="outline" size="sm" onClick={goToToday}>
                        Today
                    </Button>
                    <Button variant="outline" size="sm" onClick={goToNextWeek}>
                        <IconChevronRight className="h-4 w-4" />
                    </Button>
                </div>
            </div>

            {/* Week Grid */}
            <div className="overflow-x-auto">
                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-7 gap-3 w-full">
                    {eventsByDay.map(({ day, events: dayEvents }) => (
                        <div
                            key={day.toISOString()}
                            className="rounded-lg border bg-card p-3 min-h-24 lg:min-h-96 flex flex-col"
                        >
                            {/* Day Header */}
                            <div className="mb-3 pb-3 border-b">
                                <p className="text-xs font-semibold text-muted-foreground uppercase">
                                    {format(day, 'EEE')}
                                </p>
                                <p className="text-lg font-bold">{format(day, 'd')}</p>
                            </div>

                            {/* Events */}
                            <div className="flex-1 space-y-2 overflow-y-auto">
                                {dayEvents.length === 0 ? (
                                    <p className="text-xs text-muted-foreground">No events</p>
                                ) : (
                                    dayEvents.map((event) => (
                                        <EventCard
                                            key={event.id}
                                            event={event}
                                            onEdit={() => onEditEvent?.(event)}
                                            onDelete={() => onDeleteEvent?.(event.id)}
                                        />
                                    ))
                                )}
                            </div>
                        </div>
                    ))}
                </div>
            </div>
        </div>
    )
}
