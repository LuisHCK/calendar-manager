'use client'

import { useEffect, useState } from 'react'

import { WeekView } from '@/components/calendar/week-view'
import { EventCountdown } from '@/components/calendar/event-countdown'
import { EventCreateDialog } from '@/components/calendar/event-create-dialog'
import { ChatbotInterface } from '@/components/chatbot/chatbot-interface'
import { CalendarProvider, useCalendarContext } from '@/context/calendar-context'

function DashboardContent() {
    const { nextEventInfo, isLoading } = useCalendarContext()
    const [hasLoadedInitial, setHasLoadedInitial] = useState(false)

    useEffect(() => {
        if (!isLoading) {
            setHasLoadedInitial(true)
        }
    }, [isLoading])

    if (!hasLoadedInitial) {
        return (
            <div className="min-h-screen bg-background flex items-center justify-center">
                <p>Loading...</p>
            </div>
        )
    }

    return (
        <div className="min-h-screen bg-background">
            <main className="max-w-6xl mx-auto px-6 py-8 space-y-6">
                <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
                    <div>
                        <p className="text-sm font-medium text-muted-foreground">Weekly overview</p>
                        <h1 className="text-2xl font-semibold tracking-tight">Plan your schedule</h1>
                    </div>
                    <EventCreateDialog />
                </div>

                <div>
                    <EventCountdown event={nextEventInfo.event} timeString={nextEventInfo.timeString} />
                </div>

                <div>
                    <WeekView />
                </div>

                <ChatbotInterface />
            </main>
        </div>
    )
}

export function DashboardClient() {
    return (
        <CalendarProvider>
            <DashboardContent />
        </CalendarProvider>
    )
}
