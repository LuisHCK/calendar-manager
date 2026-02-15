import type { Metadata } from 'next'
import { Geist, Geist_Mono } from 'next/font/google'

import './globals.css'
import { ClerkProvider } from '@clerk/nextjs'
import { SiteHeader } from '@/components/site-header'

const geistSans = Geist({
    variable: '--font-geist-sans',
    subsets: ['latin'],
})

const geistMono = Geist_Mono({
    variable: '--font-geist-mono',
    subsets: ['latin'],
})

export const metadata: Metadata = {
    title: 'Calendar Manager',
    description: 'Organize your schedule with AI-powered calendar management',
    generator: 'v0.app',
}

export default function RootLayout({
    children,
}: Readonly<{
    children: React.ReactNode
}>) {
    return (
        <ClerkProvider>
            <html lang="en">
                <body className={`${geistSans.variable} ${geistMono.variable} antialiased`}>
                    <SiteHeader />
                    {children}
                </body>
            </html>
        </ClerkProvider>
    )
}
