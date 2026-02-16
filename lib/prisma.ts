import { PrismaClient } from '@prisma/client'
import { PrismaPg } from '@prisma/adapter-pg'
import { Pool } from 'pg'

const globalForPrisma = globalThis as unknown as {
    prisma?: PrismaClient
    prismaPool?: Pool
}

const datasourceUrl = process.env.DATABASE_URL

if (!datasourceUrl) {
    throw new Error('DATABASE_URL is not configured')
}

const pool =
    globalForPrisma.prismaPool ??
    new Pool({
        connectionString: datasourceUrl,
    })

const adapter = new PrismaPg(pool)

export const prisma =
    globalForPrisma.prisma ??
    new PrismaClient({
        adapter,
        log: process.env.NODE_ENV === 'development' ? ['error', 'warn'] : ['error'],
    })

if (process.env.NODE_ENV !== 'production') {
    globalForPrisma.prisma = prisma
    globalForPrisma.prismaPool = pool
}
