'use client'

import { useUser } from '@clerk/nextjs'
import { useRouter } from 'next/navigation'
import { useEffect } from 'react'
import { useCalendar } from '@/hooks/use-calendar'
import { WeekView } from '@/components/calendar/week-view'
import { EventCountdown } from '@/components/calendar/event-countdown'
import { ChatbotInterface } from '@/components/chatbot/chatbot-interface'

export default function DashboardPage() {
    const { user, isLoaded, isSignedIn } = useUser()
    const router = useRouter()
    const { weekEvents, nextEventInfo, isLoading: calendarLoading } = useCalendar()

    // Check auth
    useEffect(() => {
        if (isLoaded && !isSignedIn) {
            router.replace('/sign-in')
        }
    }, [isLoaded, isSignedIn, router])

    if (!isLoaded || calendarLoading) {
        return (
            <div className="min-h-screen bg-background flex items-center justify-center">
                <p>Loading...</p>
            </div>
        )
    }

    if (!user || !isSignedIn) {
        return null
    }

    return (
        <div className="min-h-screen bg-background">
            <main className="max-w-6xl mx-auto px-6 py-8 space-y-6">
                {/* Countdown */}
                <div>
                    <EventCountdown event={nextEventInfo.event} timeString={nextEventInfo.timeString} />
                </div>

                {/* Calendar Section */}
                <div>
                    <WeekView events={weekEvents} />
                </div>

                {/* Floating Chat Assistant */}
                <ChatbotInterface />
            </main>
        </div>
    )
}
