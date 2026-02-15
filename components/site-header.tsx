'use client'

import Link from 'next/link'
import { SignedIn, SignedOut, UserButton } from '@clerk/nextjs'
import { Button } from '@/components/ui/button'
import { Separator } from '@/components/ui/separator'

export function SiteHeader() {
    return (
        <header className="sticky top-0 z-50 border-b border-border/50 bg-background/90 backdrop-blur">
            <div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-4">
                <div className="flex items-center gap-3">
                    <div className="flex h-10 w-10 items-center justify-center rounded-full border border-primary/30 bg-primary/10 text-sm font-semibold text-primary">
                        CM
                    </div>
                    <div>
                        <Link href="/" className="text-sm font-semibold tracking-tight">
                            Calendar Manager
                        </Link>
                        <p className="text-xs text-muted-foreground">Plan smarter every day</p>
                    </div>
                </div>
                <nav className="hidden items-center gap-6 text-sm text-muted-foreground md:flex">
                    <Link href="/dashboard" className="transition hover:text-foreground">
                        Dashboard
                    </Link>
                    <Link href="/calendar" className="transition hover:text-foreground">
                        Calendar
                    </Link>
                    <Link href="/chatbot" className="transition hover:text-foreground">
                        Assistant
                    </Link>
                </nav>
                <div className="flex items-center gap-2">
                    <SignedOut>
                        <div className="flex items-center gap-2">
                            <Button asChild variant="ghost" size="sm">
                                <Link href="/sign-in">Sign in</Link>
                            </Button>
                            <Button asChild size="sm">
                                <Link href="/sign-in">Create account</Link>
                            </Button>
                        </div>
                    </SignedOut>
                    <SignedIn>
                        <div className="flex items-center gap-2">
                            <UserButton
                                appearance={{
                                    elements: {
                                        userButtonAvatarBox: 'h-9 w-9 border border-border/60 shadow-sm',
                                    },
                                }}
                            />
                        </div>
                    </SignedIn>
                </div>
            </div>
        </header>
    )
}
