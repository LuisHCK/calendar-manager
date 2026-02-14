import { Event } from './calendar-utils'
import { parse } from 'date-fns'

export interface ChatbotResponse {
    action: 'create_event' | 'delete_event' | 'list_events' | 'help' | 'unknown'
    message: string
    eventData?: Partial<Event>
    eventId?: string
}

/**
 * Simple mock chatbot parser that interprets user messages
 */
export function parseChatbotMessage(message: string): ChatbotResponse {
    const lowercaseMsg = message.toLowerCase().trim()

    // Check for delete event
    if (
        lowercaseMsg.includes('delete') ||
        lowercaseMsg.includes('remove') ||
        lowercaseMsg.includes('cancel')
    ) {
        return {
            action: 'delete_event',
            message: 'I can help you delete an event. Please provide the event name or ID.',
            eventId: extractEventId(message),
        }
    }

    // Check for list events
    if (
        lowercaseMsg.includes('show') ||
        lowercaseMsg.includes('list') ||
        lowercaseMsg.includes('what') ||
        lowercaseMsg.includes('schedule')
    ) {
        return {
            action: 'list_events',
            message: 'Here are your upcoming events for this week.',
        }
    }

    // Check for create event
    if (
        lowercaseMsg.includes('create') ||
        lowercaseMsg.includes('add') ||
        lowercaseMsg.includes('schedule') ||
        lowercaseMsg.includes('meeting') ||
        lowercaseMsg.includes('appointment')
    ) {
        const eventData = extractEventData(message)
        if (eventData.title) {
            return {
                action: 'create_event',
                message: `I'll create an event: "${eventData.title}"${
                    eventData.startTime ? ` at ${eventData.startTime}` : ''
                }. ${!eventData.startTime ? 'Please provide a time.' : 'Event created!'}`,
                eventData,
            }
        }
    }

    // Check for help
    if (lowercaseMsg.includes('help') || lowercaseMsg.includes('what')) {
        return {
            action: 'help',
            message: `I can help you:
- Create events: "Schedule a meeting at 3pm"
- Delete events: "Delete the team meeting"
- List events: "Show my schedule"
- Get help: "Help"`,
        }
    }

    return {
        action: 'unknown',
        message: `I'm not sure how to help with that. Try "help" to see what I can do.`,
    }
}

/**
 * Extract event data from a message
 */
function extractEventData(message: string): Partial<Event> {
    const eventData: Partial<Event> = {}

    // Extract title (simple pattern matching)
    const titleMatch = message.match(
        /(?:create|add|schedule)\s+(?:a\s+)?(?:meeting|event|appointment)?\s*:?\s*"?([^"]+)"?/i,
    )
    if (titleMatch) {
        eventData.title = titleMatch[1].trim()
    }

    // Extract time (simple patterns like "3pm", "15:00", "at 3")
    const timeMatch = message.match(/(?:at|on|for)\s+(\d{1,2}):?(\d{2})?\s*(am|pm)?/i)
    if (timeMatch) {
        let hour = parseInt(timeMatch[1])
        if (timeMatch[3]) {
            const ampm = timeMatch[3].toLowerCase()
            if (ampm === 'pm' && hour !== 12) hour += 12
            if (ampm === 'am' && hour === 12) hour = 0
        }
        eventData.startTime = `${hour.toString().padStart(2, '0')}:${(timeMatch[2] || '00').padStart(2, '0')}`
    }

    // Extract location
    const locationMatch = message.match(/(?:at|in|location)\s+([^,]+)/i)
    if (locationMatch) {
        eventData.location = locationMatch[1].trim()
    }

    // Extract description
    const descMatch = message.match(/(?:about|description|details)\s+([^,]+)/i)
    if (descMatch) {
        eventData.description = descMatch[1].trim()
    }

    return eventData
}

/**
 * Extract event ID from a message
 */
function extractEventId(message: string): string | undefined {
    const idMatch = message.match(/event[#-]?(\d+)/i)
    if (idMatch) {
        return `event-${idMatch[1]}`
    }
    return undefined
}
