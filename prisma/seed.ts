import { AttendeeStatus } from '@prisma/client'
import eventsFixture from '../public/data/events.json'
import usersFixture from '../public/data/users.json'
import { prisma } from '../lib/prisma'

const usersById = new Map(usersFixture.users.map((user) => [user.id, user]))

async function main() {
    console.info('🌱 Seeding database...')

    await prisma.attendee.deleteMany()
    await prisma.reminder.deleteMany()
    await prisma.event.deleteMany()
    await prisma.user.deleteMany()

    for (const user of usersFixture.users) {
        await prisma.user.create({
            data: {
                id: user.id,
                email: user.email,
                fullName: user.name,
            },
        })
    }

    for (const event of eventsFixture.events) {
        const owner = usersById.get(event.userId)

        await prisma.event.create({
            data: {
                id: event.id,
                userId: event.userId,
                title: event.title,
                description: event.description,
                location: event.location,
                color: event.color ?? 'blue',
                category: 'meeting',
                startTime: new Date(event.startTime),
                endTime: new Date(event.endTime),
                notes: event.description,
                attendees: owner
                    ? {
                          create: [
                              {
                                  email: owner.email,
                                  name: owner.name,
                                  status: AttendeeStatus.GOING,
                                  isOrganizer: true,
                              },
                          ],
                      }
                    : undefined,
                reminders: {
                    create: [{ minutesBefore: 15, channel: 'in_app' }],
                },
            },
        })
    }

    console.info('✅ Seed completed')
}

main()
    .catch((error) => {
        console.error('❌ Seed failed', error)
        process.exit(1)
    })
    .finally(async () => {
        await prisma.$disconnect()
    })
