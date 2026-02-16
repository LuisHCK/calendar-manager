'use client'

import { createContext, useContext, type ReactNode } from 'react'
import { useCalendar } from '@/hooks/use-calendar'

const CalendarContext = createContext<ReturnType<typeof useCalendar> | undefined>(undefined)

export function CalendarProvider({ children }: { children: ReactNode }) {
    const value = useCalendar()
    return <CalendarContext.Provider value={value}>{children}</CalendarContext.Provider>
}

export function useCalendarContext() {
    const context = useContext(CalendarContext)
    if (!context) {
        throw new Error('useCalendarContext must be used within a CalendarProvider')
    }
    return context
}
