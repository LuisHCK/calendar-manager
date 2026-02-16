import { prisma } from '@/lib/prisma'

interface EnsureUserOptions {
    email?: string | null
    fullName?: string | null
    imageUrl?: string | null
}

export async function ensureUserRecord(userId: string, options?: EnsureUserOptions) {
    if (!userId) {
        throw new Error('Missing userId')
    }

    return prisma.user.upsert({
        where: { id: userId },
        update: {
            email: options?.email ?? undefined,
            fullName: options?.fullName ?? undefined,
            imageUrl: options?.imageUrl ?? undefined,
        },
        create: {
            id: userId,
            email: options?.email ?? undefined,
            fullName: options?.fullName ?? undefined,
            imageUrl: options?.imageUrl ?? undefined,
        },
    })
}
