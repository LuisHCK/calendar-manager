import { LoginForm } from '@/components/auth/login-form'
import { Suspense } from 'react'

export const metadata = {
    title: 'Login - Calendar Manager',
    description: 'Login to your calendar account',
}

export default function LoginPage() {
    return (
        <div className="flex min-h-screen items-center justify-center bg-gradient-to-br from-background via-background to-muted p-4">
            <div className="w-full max-w-xl space-y-8 text-center">
                <div>
                    <p className="text-sm uppercase tracking-[0.3em] text-primary/80">Calendar Manager</p>
                    <h1 className="mt-4 text-4xl font-semibold leading-tight text-balance">Welcome Back</h1>
                    <p className="mt-2 text-muted-foreground">Manage your schedule efficiently</p>
                </div>
                <Suspense fallback={<div>Loading...</div>}>
                    <LoginForm />
                </Suspense>
            </div>
        </div>
    )
}
