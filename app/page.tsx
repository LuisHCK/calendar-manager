'use client'

import { Button } from '@/components/ui/button'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useEffect } from 'react'
import { IconArrowRight } from '@tabler/icons-react'
import { useUser } from '@clerk/nextjs'

export default function Home() {
    const { isSignedIn, isLoaded } = useUser()
    const router = useRouter()

    useEffect(() => {
        if (isLoaded && isSignedIn) {
            router.push('/dashboard')
        }
    }, [isLoaded, isSignedIn, router])

    return (
        <div className="min-h-screen flex flex-col bg-gradient-to-b from-background to-muted">
            {/* Main Content */}
            <main className="flex-1 flex items-center justify-center px-4 py-12 pt-24">
                <div className="text-center max-w-2xl mx-auto">
                    <h1 className="text-4xl md:text-6xl font-bold mb-4 text-balance">
                        Organize Your Schedule Effortlessly
                    </h1>
                    <p className="text-lg text-muted-foreground mb-8 text-balance">
                        A smart calendar app with AI-powered chatbot to help you manage events,
                        track your week, and never miss an important moment.
                    </p>

                    <div className="flex flex-col sm:flex-row gap-4 justify-center mb-12">
                        <Link href="/register">
                            <Button size="lg" className="w-full sm:w-auto">
                                Start Free
                                <IconArrowRight className="ml-2 h-4 w-4" />
                            </Button>
                        </Link>
                        <Link href="/sign-in">
                            <Button size="lg" variant="outline" className="w-full sm:w-auto">
                                Login
                            </Button>
                        </Link>
                    </div>

                    {/* Features */}
                    <div className="grid md:grid-cols-3 gap-6 mt-12">
                        <div className="rounded-lg border bg-card p-6">
                            <div className="text-2xl mb-2">📅</div>
                            <h3 className="font-semibold mb-2">Week View Calendar</h3>
                            <p className="text-sm text-muted-foreground">
                                See your entire week at a glance with all your events and
                                appointments
                            </p>
                        </div>

                        <div className="rounded-lg border bg-card p-6">
                            <div className="text-2xl mb-2">🤖</div>
                            <h3 className="font-semibold mb-2">AI Chatbot</h3>
                            <p className="text-sm text-muted-foreground">
                                Create and manage events using natural language with our smart
                                assistant
                            </p>
                        </div>

                        <div className="rounded-lg border bg-card p-6">
                            <div className="text-2xl mb-2">⏱️</div>
                            <h3 className="font-semibold mb-2">Event Countdown</h3>
                            <p className="text-sm text-muted-foreground">
                                Never be late with countdown timers to your next event
                            </p>
                        </div>
                    </div>
                </div>
            </main>

            {/* Footer */}
            <footer className="border-t bg-background py-6">
                <div className="max-w-6xl mx-auto px-4 text-center text-sm text-muted-foreground">
                    <p>Calendar Manager © 2026. Organize your time, organize your life.</p>
                </div>
            </footer>
        </div>
    )
}
