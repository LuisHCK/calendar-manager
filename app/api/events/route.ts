import { NextRequest, NextResponse } from 'next/server'
import { auth, currentUser } from '@clerk/nextjs/server'
import { ZodError } from 'zod'
import { eventPayloadSchema } from '@/lib/validators/event'
import { createEventForUser, listEventsForUser } from '@/lib/server/event-service'
import { ensureUserRecord } from '@/lib/server/user-service'

function parseDateParam(value: string | null) {
    if (!value) return null
    const parsed = new Date(value)
    return Number.isNaN(parsed.getTime()) ? null : parsed
}

export async function GET(request: NextRequest) {
    const searchParams = request.nextUrl.searchParams
    const startParam = searchParams.get('start')
    const endParam = searchParams.get('end')

    const startDate = parseDateParam(startParam)
    if (startParam && !startDate) {
        return NextResponse.json({ error: 'Invalid start date' }, { status: 400 })
    }

    const endDate = parseDateParam(endParam)
    if (endParam && !endDate) {
        return NextResponse.json({ error: 'Invalid end date' }, { status: 400 })
    }

    const { userId } = await auth()

    if (!userId) {
        return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const events = await listEventsForUser(userId, {
        start: startDate ?? undefined,
        end: endDate ?? undefined,
    })
    return NextResponse.json({ events })
}

export async function POST(request: Request) {
    try {
        const { userId } = await auth()

        if (!userId) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
        }

        const json = await request.json()
        const payload = eventPayloadSchema.parse(json)

        const clerkUser = await currentUser()
        await ensureUserRecord(userId, {
            email: clerkUser?.primaryEmailAddress?.emailAddress,
            fullName: clerkUser?.fullName,
            imageUrl: clerkUser?.imageUrl,
        })

        const event = await createEventForUser(userId, payload)
        return NextResponse.json({ event }, { status: 201 })
    } catch (error) {
        if (error instanceof ZodError) {
            return NextResponse.json({ error: 'Invalid payload', issues: error.issues }, { status: 400 })
        }

        console.error('Failed to create event', error)
        return NextResponse.json({ error: 'Server error' }, { status: 500 })
    }
}
