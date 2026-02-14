'use client'

import { useAuth } from '@/lib/auth-context'
import { useRouter } from 'next/navigation'
import { useEffect } from 'react'
import { useCalendar } from '@/hooks/use-calendar'
import { WeekView } from '@/components/calendar/week-view'
import { EventCountdown } from '@/components/calendar/event-countdown'
import { DashboardHeader } from '@/components/dashboard/dashboard-header'
import { ChatbotInterface } from '@/components/chatbot/chatbot-interface'

export default function DashboardPage() {
    const { user, isLoading: authLoading } = useAuth()
    const router = useRouter()
    const { weekEvents, nextEventInfo, isLoading: calendarLoading } = useCalendar()

    // Check auth
    useEffect(() => {
        if (!authLoading && !user) {
            router.push('/login')
        }
    }, [user, authLoading, router])

    if (authLoading || calendarLoading) {
        return (
            <div className="min-h-screen bg-background flex items-center justify-center">
                <p>Loading...</p>
            </div>
        )
    }

    if (!user) {
        return null
    }

    return (
        <div className="min-h-screen bg-background">
            <DashboardHeader user={user} />

            <main className="max-w-7xl mx-auto px-4 py-8 space-y-6">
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
