'use client'

import { useEffect, useState } from 'react'
import { format, isToday } from 'date-fns'
import { CalendarEvent } from '@/lib/calendar-utils'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { IconClock } from '@tabler/icons-react'

interface EventCountdownProps {
    event: CalendarEvent | null
    timeString: string
}

export function EventCountdown({ event, timeString }: EventCountdownProps) {
    const [displayTime, setDisplayTime] = useState(timeString)

    useEffect(() => {
        setDisplayTime(timeString)
    }, [timeString])

    if (!event) {
        return (
            <Card className="bg-gradient-to-br from-muted/50 to-background">
                <CardHeader>
                    <CardTitle className="text-lg flex items-center gap-2">
                        <IconClock className="h-5 w-5" />
                        Next Event
                    </CardTitle>
                    <CardDescription>No upcoming events</CardDescription>
                </CardHeader>
            </Card>
        )
    }

    const startDate = event.startDateTime ?? (event.startTime ? new Date(event.startTime) : null)
    const formattedDate = startDate
        ? isToday(startDate)
            ? 'Today'
            : format(startDate, 'EEEE, MMM d, yyyy')
        : null

    return (
        <Card className="bg-gradient-to-br from-primary/10 to-primary/5 border-primary/20">
            <CardHeader>
                <CardTitle className="text-lg flex items-center gap-2">
                    <IconClock className="h-5 w-5 text-primary" />
                    Next Event
                </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
                <div>
                    <p className="font-semibold text-lg text-balance">{event.title}</p>
                    {formattedDate && (
                        <p className="text-sm text-muted-foreground">Scheduled for {formattedDate}</p>
                    )}
                    <p className="text-2xl font-bold text-primary mt-2">{displayTime}</p>
                </div>
                {event.location && (
                    <div className="text-sm text-muted-foreground">
                        <p className="font-medium">Location: {event.location}</p>
                    </div>
                )}
                {event.description && (
                    <div className="text-sm text-muted-foreground">
                        <p className="font-medium">Details: {event.description}</p>
                    </div>
                )}
            </CardContent>
        </Card>
    )
}
