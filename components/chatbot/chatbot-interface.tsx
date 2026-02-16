'use client'

import { useState, useRef, useEffect } from 'react'
import { useChatbot } from '@/hooks/use-chatbot'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { IconSend, IconMessageChatbot, IconX } from '@tabler/icons-react'
import { ChatMessageBubble } from './chat-message-bubble'
import { useCalendar } from '@/hooks/use-calendar'
import { Sheet, SheetContent, SheetTitle, SheetTrigger } from '@/components/ui/sheet'

interface ChatbotInterfaceProps {
    onClose?: () => void
    onEventCreated?: () => void
}

export function ChatbotInterface({ onClose, onEventCreated }: ChatbotInterfaceProps) {
    const { messages, sendMessage } = useChatbot()
    const { addEvent } = useCalendar()
    const [input, setInput] = useState('')
    const [isLoading, setIsLoading] = useState(false)
    const [isOpen, setIsOpen] = useState(false)
    const messagesEndRef = useRef<HTMLDivElement>(null)

    const scrollToBottom = () => {
        messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
    }

    useEffect(() => {
        scrollToBottom()
    }, [messages])

    const closeChat = () => {
        setIsOpen(false)
        onClose?.()
    }

    const handleSendMessage = async (e: React.FormEvent) => {
        e.preventDefault()
        if (!input.trim()) return

        setIsLoading(true)
        const userMessage = input
        setInput('')

        try {
            const botResponse = sendMessage(userMessage)

            // Handle event creation
            if (botResponse.action === 'create_event' && botResponse.eventData?.title) {
                // Simulate delay for better UX
                await new Promise((resolve) => setTimeout(resolve, 500))
                await addEvent(botResponse.eventData)
                onEventCreated?.()
            }
        } catch (error) {
            console.error('Failed to process chatbot message', error)
        } finally {
            setIsLoading(false)
        }
    }

    return (
        <div className="fixed bottom-4 right-4 z-50 flex flex-col items-end gap-3 sm:gap-4">
            <Sheet
                open={isOpen}
                onOpenChange={(open) => {
                    setIsOpen(open)
                    if (!open) onClose?.()
                }}
            >
                <SheetTrigger asChild>
                    <Button className="rounded-full shadow-lg px-4 sm:px-5 gap-2" size="lg">
                        <IconMessageChatbot className="h-5 w-5" />
                        <span className="hidden sm:inline">Chat with assistant</span>
                    </Button>
                </SheetTrigger>

                <SheetContent
                    side="right"
                    className="p-0 border-none bg-transparent shadow-none sm:max-w-md h-full"
                >
                    <SheetTitle className="sr-only">Calendar Assistant</SheetTitle>
                    <Card className="h-full flex flex-col shadow-xl rounded-none sm:rounded-l-xl">
                        {/* Header */}
                        <CardHeader className="border-b flex flex-row items-center justify-between py-4 px-4">
                            <div className="flex items-center gap-2">
                                <IconMessageChatbot className="h-5 w-5 text-primary" />
                                <CardTitle className="text-lg">Calendar Assistant</CardTitle>
                            </div>
                        </CardHeader>

                        {/* Messages */}
                        <CardContent className="flex-1 overflow-y-auto p-4 space-y-4">
                            {messages.length === 0 ? (
                                <div className="flex flex-col items-center justify-center h-full text-center py-8">
                                    <IconMessageChatbot className="h-12 w-12 text-muted-foreground/50 mb-2" />
                                    <p className="text-muted-foreground text-sm">
                                        Hi! I'm your calendar assistant. I can help you:
                                    </p>
                                    <ul className="text-xs text-muted-foreground mt-3 space-y-1">
                                        <li>• Create events: "Schedule a meeting at 3pm"</li>
                                        <li>• Delete events: "Remove the team meeting"</li>
                                        <li>• View your schedule: "Show my events"</li>
                                    </ul>
                                </div>
                            ) : (
                                messages.map((message) => (
                                    <ChatMessageBubble key={message.id} message={message} />
                                ))
                            )}
                            <div ref={messagesEndRef} />
                        </CardContent>

                        {/* Input */}
                        <div className="border-t p-4">
                            <form onSubmit={handleSendMessage} className="flex gap-2">
                                <Input
                                    placeholder="Ask me to create an event..."
                                    value={input}
                                    onChange={(e) => setInput(e.target.value)}
                                    disabled={isLoading}
                                    className="flex-1"
                                />
                                <Button
                                    type="submit"
                                    size="sm"
                                    disabled={isLoading || !input.trim()}
                                    className="px-3"
                                >
                                    <IconSend className="h-4 w-4" />
                                </Button>
                            </form>
                        </div>
                    </Card>
                </SheetContent>
            </Sheet>
        </div>
    )
}
