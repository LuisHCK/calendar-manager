'use client'

import { Button } from '@/components/ui/button'
import { useRouter } from 'next/navigation'
import { IconLogout, IconCalendar } from '@tabler/icons-react'
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { useClerk, useUser } from '@clerk/nextjs'

export function DashboardHeader() {
    const { user } = useUser()
    const { signOut } = useClerk()
    const router = useRouter()

    const handleLogout = async () => {
        await signOut()
        router.push('/sign-in')
    }

    if (!user) {
        return null
    }

    const displayName = user.fullName || user.firstName || user.username || 'You'
    const email = user.primaryEmailAddress?.emailAddress ?? user.emailAddresses[0]?.emailAddress ?? ''
    const initials = `${displayName.charAt(0)}`.toUpperCase()

    return (
        <header className="border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60 sticky top-0 z-50">
            <div className="max-w-7xl mx-auto px-4 py-4 flex items-center justify-between">
                <div className="flex items-center gap-3">
                    <IconCalendar className="h-6 w-6 text-primary" />
                    <h1 className="text-xl font-bold">Calendar Manager</h1>
                </div>

                <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                        <Button variant="outline" className="rounded-full h-10 w-10 p-0">
                            {initials}
                        </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end" className="w-56">
                        <div className="px-2 py-1.5">
                            <p className="text-sm font-semibold">{displayName}</p>
                            {email ? <p className="text-xs text-muted-foreground">{email}</p> : null}
                        </div>
                        <div className="my-1 border-t" />
                        <DropdownMenuItem onClick={handleLogout} className="text-destructive">
                            <IconLogout className="h-4 w-4 mr-2" />
                            Logout
                        </DropdownMenuItem>
                    </DropdownMenuContent>
                </DropdownMenu>
            </div>
        </header>
    )
}
