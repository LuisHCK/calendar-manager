'use client'

import { ChatMessage } from '@/hooks/use-chatbot'
import { IconMessageChatbot, IconUser } from '@tabler/icons-react'

interface ChatMessageBubbleProps {
    message: ChatMessage
}

export function ChatMessageBubble({ message }: ChatMessageBubbleProps) {
    const isUser = message.sender === 'user'

    return (
        <div className={`flex gap-3 ${isUser ? 'flex-row-reverse' : 'flex-row'}`}>
            <div className="flex-shrink-0">
                {isUser ? (
                    <div className="h-8 w-8 rounded-full bg-primary flex items-center justify-center">
                        <IconUser className="h-4 w-4 text-primary-foreground" />
                    </div>
                ) : (
                    <div className="h-8 w-8 rounded-full bg-muted flex items-center justify-center">
                        <IconMessageChatbot className="h-4 w-4 text-muted-foreground" />
                    </div>
                )}
            </div>
            <div
                className={`flex-1 ${
                    isUser
                        ? 'bg-primary text-primary-foreground rounded-lg rounded-tr-none'
                        : 'bg-muted text-foreground rounded-lg rounded-tl-none'
                } p-3 max-w-xs`}
            >
                <p className="text-sm whitespace-pre-wrap break-words">{message.message}</p>
                <p className="text-xs opacity-70 mt-1">
                    {message.timestamp.toLocaleTimeString([], {
                        hour: '2-digit',
                        minute: '2-digit',
                    })}
                </p>
            </div>
        </div>
    )
}
