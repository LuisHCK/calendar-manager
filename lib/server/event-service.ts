import { AttendeeStatus, EventStatus, Prisma } from '@prisma/client'
import { prisma } from '@/lib/prisma'
import { EventPayload } from '@/lib/validators/event'

const eventWithRelations = Prisma.validator<Prisma.EventDefaultArgs>()({
    include: {
        attendees: true,
        reminders: true,
    },
})

type EventEntity = Prisma.EventGetPayload<typeof eventWithRelations>

function buildBaseEventData(payload: EventPayload, userId: string) {
    return {
        userId,
        title: payload.title,
        description: payload.description,
        location: payload.location,
        color: payload.color ?? 'blue',
        category: payload.category,
        status: (payload.status as EventStatus | undefined) ?? EventStatus.SCHEDULED,
        isAllDay: payload.isAllDay ?? false,
        startTime: new Date(payload.startTime),
        endTime: new Date(payload.endTime),
        timezone: payload.timezone ?? 'UTC',
        recurrenceRule: payload.recurrenceRule,
        recurrenceEndsAt: payload.recurrenceEndsAt ? new Date(payload.recurrenceEndsAt) : undefined,
        recurrenceExceptionDates: payload.recurrenceExceptionDates?.map((date) => new Date(date)) ?? undefined,
        notes: payload.notes,
    }
}

type ListEventsOptions = {
    start?: Date
    end?: Date
}

export async function listEventsForUser(userId: string, options?: ListEventsOptions) {
    const rangeFilters: Prisma.EventWhereInput[] = []

    if (options?.start) {
        rangeFilters.push({ endTime: { gte: options.start } })
    }

    if (options?.end) {
        rangeFilters.push({ startTime: { lte: options.end } })
    }

    return prisma.event.findMany({
        where: {
            userId,
            ...(rangeFilters.length ? { AND: rangeFilters } : {}),
        },
        orderBy: { startTime: 'asc' },
        include: eventWithRelations.include,
    })
}

export async function getEventForUser(userId: string, eventId: string) {
    return prisma.event.findFirst({
        where: { id: eventId, userId },
        include: eventWithRelations.include,
    })
}

export async function createEventForUser(userId: string, payload: EventPayload) {
    return prisma.event.create({
        data: {
            ...buildBaseEventData(payload, userId),
            attendees: payload.attendees
                ? {
                      create: payload.attendees.map((attendee) => ({
                          email: attendee.email.toLowerCase(),
                          name: attendee.name,
                          status: (attendee.status as AttendeeStatus | undefined) ?? AttendeeStatus.NONE,
                          isOrganizer: attendee.isOrganizer ?? false,
                      })),
                  }
                : undefined,
            reminders: payload.reminders
                ? {
                      create: payload.reminders.map((reminder) => ({
                          minutesBefore: reminder.minutesBefore,
                          channel: reminder.channel ?? 'in_app',
                      })),
                  }
                : undefined,
        },
        include: eventWithRelations.include,
    })
}

export async function updateEventForUser(userId: string, eventId: string, payload: EventPayload) {
    const existing = await prisma.event.findFirst({ where: { id: eventId, userId } })

    if (!existing) {
        return null
    }

    return prisma.event.update({
        where: { id: eventId },
        data: {
            ...buildBaseEventData(payload, userId),
            attendees: payload.attendees
                ? {
                      deleteMany: {},
                      create: payload.attendees.map((attendee) => ({
                          email: attendee.email.toLowerCase(),
                          name: attendee.name,
                          status: (attendee.status as AttendeeStatus | undefined) ?? AttendeeStatus.NONE,
                          isOrganizer: attendee.isOrganizer ?? false,
                      })),
                  }
                : undefined,
            reminders: payload.reminders
                ? {
                      deleteMany: {},
                      create: payload.reminders.map((reminder) => ({
                          minutesBefore: reminder.minutesBefore,
                          channel: reminder.channel ?? 'in_app',
                      })),
                  }
                : undefined,
        },
        include: eventWithRelations.include,
    })
}

export async function deleteEventForUser(userId: string, eventId: string) {
    const deleted = await prisma.event.deleteMany({
        where: { id: eventId, userId },
    })

    return deleted.count > 0
}

export type { EventEntity }
