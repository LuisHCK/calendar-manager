'use client'

import { useState } from 'react'
import { parseChatbotMessage, ChatbotResponse } from '@/lib/chatbot-parser'

export interface ChatMessage {
    id: string
    sender: 'user' | 'bot'
    message: string
    timestamp: Date
    action?: ChatbotResponse['action']
    eventData?: ChatbotResponse['eventData']
}

export function useChatbot() {
    const [messages, setMessages] = useState<ChatMessage[]>([])

    const sendMessage = (userMessage: string): ChatMessage => {
        // Add user message
        const userMsg: ChatMessage = {
            id: `msg-${Date.now()}`,
            sender: 'user',
            message: userMessage,
            timestamp: new Date(),
        }

        // Parse user message
        const response = parseChatbotMessage(userMessage)

        // Add bot response
        const botMsg: ChatMessage = {
            id: `msg-${Date.now()}-bot`,
            sender: 'bot',
            message: response.message,
            timestamp: new Date(),
            action: response.action,
            eventData: response.eventData,
        }

        setMessages((prev) => [...prev, userMsg, botMsg])

        return botMsg
    }

    const clearMessages = () => {
        setMessages([])
    }

    return {
        messages,
        sendMessage,
        clearMessages,
    }
}
