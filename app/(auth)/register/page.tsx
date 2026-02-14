import { RegisterForm } from '@/components/auth/register-form'

export const metadata = {
    title: 'Register - Calendar Manager',
    description: 'Create a new calendar account',
}

export default function RegisterPage() {
    return (
        <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-background via-background to-muted p-4">
            <div className="w-full">
                <div className="mb-8 text-center">
                    <h1 className="text-3xl font-bold text-balance">Create Your Account</h1>
                    <p className="text-muted-foreground mt-2">Start managing your schedule today</p>
                </div>
                <RegisterForm />
            </div>
        </div>
    )
}
