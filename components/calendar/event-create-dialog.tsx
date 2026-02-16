'use client'

import * as React from 'react'
import { z } from 'zod'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { Button } from '@/components/ui/button'
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
    DialogTrigger,
} from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import {
    Form,
    FormControl,
    FormDescription,
    FormField,
    FormItem,
    FormLabel,
    FormMessage,
} from '@/components/ui/form'
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select'
import { useCalendarContext } from '@/context/calendar-context'
import { useToast } from '@/components/ui/use-toast'

const COLOR_OPTIONS = [
    { label: 'Primary blue', value: 'blue' },
    { label: 'Success green', value: 'green' },
    { label: 'Orange', value: 'orange' },
    { label: 'Purple', value: 'purple' },
    { label: 'Pink', value: 'pink' },
    { label: 'Indigo', value: 'indigo' },
    { label: 'Alert red', value: 'red' },
]

const DURATION_OPTIONS = [
    { label: '30 minutes', value: '30' },
    { label: '1 hour', value: '60' },
    { label: '2 hours', value: '120' },
    { label: '3 hours', value: '180' },
    { label: '4 hours', value: '240' },
    { label: '5 hours', value: '300' },
    { label: '6 hours', value: '360' },
    { label: 'Full day', value: '1440' },
] as const

const durationValues = DURATION_OPTIONS.map((option) => option.value) as [
    (typeof DURATION_OPTIONS)[number]['value'],
    ...((typeof DURATION_OPTIONS)[number]['value'])[],
]

const eventFormSchema = z
    .object({
        title: z.string().min(2, 'Title is required'),
        description: z.string().max(500, 'Keep descriptions under 500 characters').optional(),
        location: z.string().max(120, 'Location is too long').optional(),
        start: z.string().min(1, 'Start date is required'),
        durationMinutes: z.enum(durationValues),
        color: z.string().min(1, 'Select a color'),
    })
    .refine((data) => !Number.isNaN(new Date(data.start).getTime()), {
        message: 'Provide a valid start date',
        path: ['start'],
    })

type EventFormValues = z.infer<typeof eventFormSchema>

function formatForDatetimeLocal(date: Date) {
    const year = date.getFullYear()
    const month = `${date.getMonth() + 1}`.padStart(2, '0')
    const day = `${date.getDate()}`.padStart(2, '0')
    const hours = `${date.getHours()}`.padStart(2, '0')
    const minutes = `${date.getMinutes()}`.padStart(2, '0')
    return `${year}-${month}-${day}T${hours}:${minutes}`
}

function getDefaultStartDate() {
    const start = new Date()
    start.setMinutes(0, 0, 0)
    start.setHours(start.getHours() + 1)
    return formatForDatetimeLocal(start)
}

function getDefaultFormValues(): EventFormValues {
    return {
        title: '',
        description: '',
        location: '',
        start: getDefaultStartDate(),
        durationMinutes: DURATION_OPTIONS[1]?.value ?? '60',
        color: COLOR_OPTIONS[0]?.value ?? 'blue',
    }
}

function formatEndPreview(date: Date | null) {
    if (!date) return null
    return new Intl.DateTimeFormat(undefined, {
        weekday: 'short',
        month: 'short',
        day: 'numeric',
        hour: 'numeric',
        minute: '2-digit',
    }).format(date)
}

export function EventCreateDialog() {
    const { addEvent } = useCalendarContext()
    const { toast } = useToast()
    const [open, setOpen] = React.useState(false)
    const defaultValues = React.useMemo(() => getDefaultFormValues(), [])

    const form = useForm<EventFormValues>({
        resolver: zodResolver(eventFormSchema),
        defaultValues,
    })

    const resetForm = React.useCallback(() => {
        const values = getDefaultFormValues()
        form.reset({
            ...values,
            color: form.getValues('color') || values.color,
            durationMinutes: form.getValues('durationMinutes') || values.durationMinutes,
        })
    }, [form])

    const handleSubmit = async (values: EventFormValues) => {
        try {
            const durationMinutes = Number(values.durationMinutes)
            const startDate = new Date(values.start)
            const endDate = new Date(startDate.getTime() + durationMinutes * 60 * 1000)

            await addEvent({
                title: values.title,
                description: values.description || undefined,
                location: values.location || undefined,
                startTime: startDate.toISOString(),
                endTime: endDate.toISOString(),
                color: values.color,
            })

            toast({
                title: 'Event created',
                description: 'Your schedule has been updated.',
            })

            resetForm()
            setOpen(false)
        } catch (error) {
            console.error('Failed to create event', error)
            toast({
                title: 'Unable to create event',
                description: 'Something went wrong. Please try again.',
                variant: 'destructive',
            })
        }
    }

    const isSubmitting = form.formState.isSubmitting
    const startValue = form.watch('start')
    const durationValue = Number(form.watch('durationMinutes') || DURATION_OPTIONS[1].value)
    const endPreview = React.useMemo(() => {
        if (!startValue) return null
        const startDate = new Date(startValue)
        if (Number.isNaN(startDate.getTime())) return null
        return new Date(startDate.getTime() + durationValue * 60 * 1000)
    }, [durationValue, startValue])

    return (
        <Dialog
            open={open}
            onOpenChange={(nextOpen) => {
                setOpen(nextOpen)
                if (!nextOpen) {
                    resetForm()
                }
            }}
        >
            <DialogTrigger asChild>
                <Button size="sm">Create event</Button>
            </DialogTrigger>
            <DialogContent>
                <DialogHeader>
                    <DialogTitle>Schedule a new event</DialogTitle>
                    <DialogDescription>
                        Provide a few quick details to add this event to your calendar.
                    </DialogDescription>
                </DialogHeader>

                <Form {...form}>
                    <form onSubmit={form.handleSubmit(handleSubmit)} className="space-y-6">
                        <FormField
                            control={form.control}
                            name="title"
                            render={({ field }) => (
                                <FormItem>
                                    <FormLabel>Title</FormLabel>
                                    <FormControl>
                                        <Input placeholder="Team sync" {...field} />
                                    </FormControl>
                                    <FormMessage />
                                </FormItem>
                            )}
                        />

                        <div className="grid gap-4 sm:grid-cols-2">
                            <FormField
                                control={form.control}
                                name="start"
                                render={({ field }) => (
                                    <FormItem>
                                        <FormLabel>Starts</FormLabel>
                                        <FormControl>
                                            <Input type="datetime-local" {...field} />
                                        </FormControl>
                                        <FormMessage />
                                    </FormItem>
                                )}
                            />
                            <FormField
                                control={form.control}
                                name="durationMinutes"
                                render={({ field }) => (
                                    <FormItem>
                                        <FormLabel>Duration</FormLabel>
                                        <Select
                                            onValueChange={field.onChange}
                                            value={field.value}
                                        >
                                            <FormControl>
                                                <SelectTrigger>
                                                    <SelectValue placeholder="Select duration" />
                                                </SelectTrigger>
                                            </FormControl>
                                            <SelectContent>
                                                {DURATION_OPTIONS.map((option) => (
                                                    <SelectItem key={option.value} value={option.value}>
                                                        {option.label}
                                                    </SelectItem>
                                                ))}
                                            </SelectContent>
                                        </Select>
                                        <FormDescription>
                                            {endPreview
                                                ? `Ends ${formatEndPreview(endPreview)}`
                                                : 'Select a duration to calculate the end time.'}
                                        </FormDescription>
                                        <FormMessage />
                                    </FormItem>
                                )}
                            />
                        </div>

                        <FormField
                            control={form.control}
                            name="location"
                            render={({ field }) => (
                                <FormItem>
                                    <FormLabel>Location</FormLabel>
                                    <FormControl>
                                        <Input placeholder="Conference room A" {...field} />
                                    </FormControl>
                                    <FormMessage />
                                </FormItem>
                            )}
                        />

                        <FormField
                            control={form.control}
                            name="description"
                            render={({ field }) => (
                                <FormItem>
                                    <FormLabel>Notes</FormLabel>
                                    <FormControl>
                                        <Textarea
                                            placeholder="Share agenda, context, or links for this event."
                                            className="min-h-[100px]"
                                            {...field}
                                        />
                                    </FormControl>
                                    <FormMessage />
                                </FormItem>
                            )}
                        />

                        <FormField
                            control={form.control}
                            name="color"
                            render={({ field }) => (
                                <FormItem>
                                    <FormLabel>Label color</FormLabel>
                                    <Select onValueChange={field.onChange} value={field.value}>
                                        <FormControl>
                                            <SelectTrigger>
                                                <SelectValue placeholder="Select a color" />
                                            </SelectTrigger>
                                        </FormControl>
                                        <SelectContent>
                                            {COLOR_OPTIONS.map((option) => (
                                                <SelectItem key={option.value} value={option.value}>
                                                    {option.label}
                                                </SelectItem>
                                            ))}
                                        </SelectContent>
                                    </Select>
                                    <FormMessage />
                                </FormItem>
                            )}
                        />

                        <DialogFooter>
                            <Button
                                type="button"
                                variant="ghost"
                                onClick={() => {
                                    setOpen(false)
                                }}
                                disabled={isSubmitting}
                            >
                                Cancel
                            </Button>
                            <Button type="submit" disabled={isSubmitting}>
                                {isSubmitting ? 'Creating...' : 'Create event'}
                            </Button>
                        </DialogFooter>
                    </form>
                </Form>
            </DialogContent>
        </Dialog>
    )
}
