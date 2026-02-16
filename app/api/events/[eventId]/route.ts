import { NextResponse } from 'next/server'
import { auth } from '@clerk/nextjs/server'
import { ZodError } from 'zod'
import { eventPayloadSchema } from '@/lib/validators/event'
import {
    deleteEventForUser,
    getEventForUser,
    updateEventForUser,
} from '@/lib/server/event-service'

export async function GET(
    _request: Request,
    { params }: { params: { eventId: string } },
) {
    const { userId } = await auth()

    if (!userId) {
        return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const event = await getEventForUser(userId, params.eventId)

    if (!event) {
        return NextResponse.json({ error: 'Not found' }, { status: 404 })
    }

    return NextResponse.json({ event })
}

export async function PATCH(
    request: Request,
    { params }: { params: { eventId: string } },
) {
    try {
        const { userId } = await auth()

        if (!userId) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
        }

        const json = await request.json()
        const payload = eventPayloadSchema.parse(json)
        const event = await updateEventForUser(userId, params.eventId, payload)

        if (!event) {
            return NextResponse.json({ error: 'Not found' }, { status: 404 })
        }

        return NextResponse.json({ event })
    } catch (error) {
        if (error instanceof ZodError) {
            return NextResponse.json({ error: 'Invalid payload', issues: error.issues }, { status: 400 })
        }

        console.error('Failed to update event', error)
        return NextResponse.json({ error: 'Server error' }, { status: 500 })
    }
}

export async function DELETE(
    _request: Request,
    { params }: { params: { eventId: string } },
) {
    const { userId } = await auth()

    if (!userId) {
        return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const deleted = await deleteEventForUser(userId, params.eventId)

    if (!deleted) {
        return NextResponse.json({ error: 'Not found' }, { status: 404 })
    }

    return NextResponse.json({ success: true })
}
