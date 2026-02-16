'use client'
import { Fragment } from 'react'
import { SignedIn, SignedOut, UserButton } from '@clerk/nextjs'
import { Button } from '@/components/ui/button'
import Link from 'next/link'

const Avatar = () => {
    return (
        <Fragment>
            <SignedOut>
                <div className="flex items-center gap-2">
                    <Button asChild variant="ghost" size="sm">
                        <Link href="/sign-in">Sign in</Link>
                    </Button>
                    <Button asChild size="sm">
                        <Link href="/sign-in">Create account</Link>
                    </Button>
                </div>
            </SignedOut>
            <SignedIn>
                <div className="flex items-center gap-2">
                    <UserButton
                        appearance={{
                            elements: {
                                userButtonAvatarBox: 'h-9 w-9 border border-border/60 shadow-sm',
                            },
                        }}
                    />
                </div>
            </SignedIn>
        </Fragment>
    )
}

export default Avatar
