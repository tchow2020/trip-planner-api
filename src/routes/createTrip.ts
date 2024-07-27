import type { FastifyInstance } from 'fastify'
import type { ZodTypeProvider } from 'fastify-type-provider-zod'
import dayjs from 'dayjs'
import nodemailer from 'nodemailer'
import { prisma } from '../lib/prisma'
import { getMailClient } from '../lib/mail'
import { z } from 'zod'

export async function createTrip(app: FastifyInstance) {
	app.withTypeProvider<ZodTypeProvider>().post(
		'/trip/register',
		{
			schema: {
				body: z.object({
					destination: z.string().min(4),
					starts_at: z.coerce.date(),
					ends_at: z.coerce.date(),
					owner_name: z.string(),
					owner_email: z.string().email(),
				}),
			},
		},
		async (request) => {
			const { destination, ends_at, starts_at, owner_name, owner_email } =
				request.body

			if (dayjs(starts_at).isBefore(new Date())) {
				console.error('Entrou no início')
				throw new Error('Invalid trip start date')
			}

			if (dayjs(ends_at).isBefore(new Date())) {
				console.error('Entrou no final')
				throw new Error('Invalid trip end date')
			}

			const trip = await prisma.trip.create({
				data: {
					destination,
					starts_at,
					ends_at,
					partipants: {
						create: {
							name: owner_name,
							email: owner_email,
						},
					},
				},
			})

			const mail = await getMailClient()

			const message = await mail.sendMail({
				from: {
					name: 'Equipe plann.er',
					address: 'lgmds2017@outlook.com',
				},
				to: {
					name: owner_name,
					address: owner_email,
				},
				subject: 'Testando envio de e-mail',
				html: '<p>Teste do envio de e-mail<p>',
			})
			console.log(nodemailer.getTestMessageUrl(message))

			return { tripId: trip.id }
		},
	)
}
