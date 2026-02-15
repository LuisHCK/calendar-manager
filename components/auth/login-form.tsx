import { SignIn } from '@clerk/nextjs'

export function LoginForm() {
    return (
        <div className="mx-auto flex w-full max-w-md justify-center">
            <SignIn
                routing='hash'
                appearance={{
                    elements: {
                        card: 'shadow-xl border border-border rounded-2xl',
                        footer: 'hidden',
                        formButtonPrimary: 'bg-primary text-primary-foreground hover:bg-primary/90',
                    },
                }}
            />
        </div>
    )
}
