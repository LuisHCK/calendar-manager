import { z } from 'zod'

export const eventStatusValues = ['SCHEDULED', 'COMPLETED', 'CANCELLED'] as const
export const attendeeStatusValues = ['NONE', 'GOING', 'TENTATIVE', 'DECLINED'] as const

export const attendeeInputSchema = z.object({
    email: z.string().email(),
    name: z.string().min(1).optional(),
    status: z.enum(attendeeStatusValues).optional(),
    isOrganizer: z.boolean().optional(),
})

export const reminderInputSchema = z.object({
    minutesBefore: z.number().int().min(0).max(60 * 24 * 30).default(15),
    channel: z.string().min(2).optional(),
})

export const eventPayloadSchema = z
    .object({
        title: z.string().min(1),
        description: z.string().optional(),
        location: z.string().optional(),
        color: z.string().optional(),
        category: z.string().optional(),
        status: z.enum(eventStatusValues).optional(),
        isAllDay: z.boolean().optional(),
        startTime: z.string().datetime({ offset: true }),
        endTime: z.string().datetime({ offset: true }),
        timezone: z.string().optional(),
        recurrenceRule: z.string().optional(),
        recurrenceEndsAt: z.string().datetime({ offset: true }).optional(),
        recurrenceExceptionDates: z.array(z.string().datetime({ offset: true })).optional(),
        notes: z.string().optional(),
        attendees: z.array(attendeeInputSchema).optional(),
        reminders: z.array(reminderInputSchema).optional(),
    })
    .refine(
        (data) =>
            new Date(data.endTime).getTime() > new Date(data.startTime).getTime() ||
            data.isAllDay === true,
        {
            message: 'endTime must be after startTime',
            path: ['endTime'],
        },
    )

export type EventPayload = z.infer<typeof eventPayloadSchema>
export type AttendeeInput = z.infer<typeof attendeeInputSchema>
export type ReminderInput = z.infer<typeof reminderInputSchema>
