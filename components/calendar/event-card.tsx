'use client'

import { formatTimeRange, CalendarEvent } from '@/lib/calendar-utils'
import { IconEdit, IconTrash, IconMapPin, IconClock } from '@tabler/icons-react'
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'

interface EventCardProps {
    event: CalendarEvent
    onEdit?: () => void
    onDelete?: () => void
}

export function EventCard({ event, onEdit, onDelete }: EventCardProps) {
    const colorClasses: Record<string, string> = {
        blue: 'bg-blue-100 border-blue-300 text-blue-900 dark:bg-blue-900/30 dark:border-blue-700 dark:text-blue-200',
        green: 'bg-green-100 border-green-300 text-green-900 dark:bg-green-900/30 dark:border-green-700 dark:text-green-200',
        orange: 'bg-orange-100 border-orange-300 text-orange-900 dark:bg-orange-900/30 dark:border-orange-700 dark:text-orange-200',
        purple: 'bg-purple-100 border-purple-300 text-purple-900 dark:bg-purple-900/30 dark:border-purple-700 dark:text-purple-200',
        pink: 'bg-pink-100 border-pink-300 text-pink-900 dark:bg-pink-900/30 dark:border-pink-700 dark:text-pink-200',
        indigo: 'bg-indigo-100 border-indigo-300 text-indigo-900 dark:bg-indigo-900/30 dark:border-indigo-700 dark:text-indigo-200',
        red: 'bg-red-100 border-red-300 text-red-900 dark:bg-red-900/30 dark:border-red-700 dark:text-red-200',
    }

    const pastColorClasses: Record<string, string> = {
        blue: 'bg-blue-50 border-blue-100 text-blue-500 dark:bg-blue-900/10 dark:border-blue-800 dark:text-blue-400',
        green: 'bg-green-50 border-green-100 text-green-500 dark:bg-green-900/10 dark:border-green-800 dark:text-green-400',
        orange: 'bg-orange-50 border-orange-100 text-orange-500 dark:bg-orange-900/10 dark:border-orange-800 dark:text-orange-400',
        purple: 'bg-purple-50 border-purple-100 text-purple-500 dark:bg-purple-900/10 dark:border-purple-800 dark:text-purple-400',
        pink: 'bg-pink-50 border-pink-100 text-pink-500 dark:bg-pink-900/10 dark:border-pink-800 dark:text-pink-400',
        indigo: 'bg-indigo-50 border-indigo-100 text-indigo-500 dark:bg-indigo-900/10 dark:border-indigo-800 dark:text-indigo-400',
        red: 'bg-red-50 border-red-100 text-red-500 dark:bg-red-900/10 dark:border-red-800 dark:text-red-400',
    }

    const isPast = event.endDateTime < new Date()

    const className = isPast
        ? pastColorClasses[event.color] || pastColorClasses.blue
        : colorClasses[event.color] || colorClasses.blue

    return (
        <div
            className={`rounded border p-2 text-xs space-y-1 cursor-pointer hover:shadow-md transition-shadow ${className}`}
        >
            <div className="flex items-start justify-between gap-1">
                <div className="flex-1 min-w-0">
                    <p className="font-semibold truncate">{event.title}</p>
                    <div className="flex items-center gap-1 text-xs opacity-80 mt-1">
                        <IconClock className="h-3 w-3" />
                        <span className="truncate">
                            {formatTimeRange(event.startDateTime, event.endDateTime)}
                        </span>
                    </div>
                    {event.location && (
                        <div className="flex items-center gap-1 text-xs opacity-80 mt-1">
                            <IconMapPin className="h-3 w-3" />
                            <span className="truncate">{event.location}</span>
                        </div>
                    )}
                </div>
                <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                        <button className="opacity-0 hover:opacity-100 p-1 hover:bg-black/10 rounded transition-opacity">
                            •••
                        </button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end" className="w-32">
                        <DropdownMenuItem onClick={onEdit}>
                            <IconEdit className="h-3 w-3 mr-2" />
                            Edit
                        </DropdownMenuItem>
                        <DropdownMenuItem onClick={onDelete} className="text-destructive">
                            <IconTrash className="h-3 w-3 mr-2" />
                            Delete
                        </DropdownMenuItem>
                    </DropdownMenuContent>
                </DropdownMenu>
            </div>
            {event.description && (
                <p className="text-xs opacity-80 line-clamp-1">{event.description}</p>
            )}
        </div>
    )
}
