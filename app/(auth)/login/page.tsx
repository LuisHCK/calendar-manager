import { LoginForm } from '@/components/auth/login-form'
import { redirect } from 'next/navigation'
import { Suspense } from 'react'

export const metadata = {
    title: 'Login - Calendar Manager',
    description: 'Login to your calendar account',
}

export default function LoginPage() {
    return (
        <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-background via-background to-muted p-4">
            <div className="w-full">
                <div className="mb-8 text-center">
                    <h1 className="text-3xl font-bold text-balance">Welcome Back</h1>
                    <p className="text-muted-foreground mt-2">Manage your schedule efficiently</p>
                </div>
                <Suspense fallback={<div>Loading...</div>}>
                    <LoginForm />
                </Suspense>
            </div>
        </div>
    )
}
