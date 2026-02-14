'use client'

import React, { createContext, useContext, useState, useEffect } from 'react'

export interface User {
    id: string
    name: string
    email: string
}

interface AuthContextType {
    user: User | null
    isLoading: boolean
    login: (email: string, password: string) => Promise<void>
    register: (name: string, email: string, password: string) => Promise<void>
    logout: () => void
}

const AuthContext = createContext<AuthContextType | undefined>(undefined)

export function AuthProvider({ children }: { children: React.ReactNode }) {
    const [user, setUser] = useState<User | null>(null)
    const [isLoading, setIsLoading] = useState(true)

    // Load user from localStorage on mount
    useEffect(() => {
        const savedUser = localStorage.getItem('currentUser')
        if (savedUser) {
            setUser(JSON.parse(savedUser))
        }
        setIsLoading(false)
    }, [])

    const login = async (email: string, password: string) => {
        setIsLoading(true)
        try {
            // Simulate API call delay
            await new Promise((resolve) => setTimeout(resolve, 500))

            // Load users from mock data
            const response = await fetch('/data/users.json')
            const data = await response.json()

            // Find user by email and password
            const foundUser = data.users.find(
                (u: any) => u.email === email && u.password === password,
            )

            if (!foundUser) {
                throw new Error('Invalid email or password')
            }

            const loggedInUser: User = {
                id: foundUser.id,
                name: foundUser.name,
                email: foundUser.email,
            }

            setUser(loggedInUser)
            localStorage.setItem('currentUser', JSON.stringify(loggedInUser))
        } finally {
            setIsLoading(false)
        }
    }

    const register = async (name: string, email: string, password: string) => {
        setIsLoading(true)
        try {
            // Simulate API call delay
            await new Promise((resolve) => setTimeout(resolve, 500))

            // Load existing users
            const response = await fetch('/data/users.json')
            const data = await response.json()

            // Check if user already exists
            const existingUser = data.users.find((u: any) => u.email === email)
            if (existingUser) {
                throw new Error('User with this email already exists')
            }

            // Create new user (in a real app, this would be saved to database)
            const newUser: User = {
                id: `user-${Date.now()}`,
                name,
                email,
            }

            setUser(newUser)
            localStorage.setItem('currentUser', JSON.stringify(newUser))
        } finally {
            setIsLoading(false)
        }
    }

    const logout = () => {
        setUser(null)
        localStorage.removeItem('currentUser')
    }

    return (
        <AuthContext.Provider value={{ user, isLoading, login, register, logout }}>
            {children}
        </AuthContext.Provider>
    )
}

export function useAuth() {
    const context = useContext(AuthContext)
    if (context === undefined) {
        throw new Error('useAuth must be used within AuthProvider')
    }
    return context
}
