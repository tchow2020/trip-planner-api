import type { FastifyInstance } from 'fastify'
import type { ZodTypeProvider } from 'fastify-type-provider-zod'
import nodemailer from 'nodemailer'
import { prisma } from '../lib/prisma'
import { getMailClient } from '../lib/mail'
import { z } from 'zod'
import { dayjs } from '../lib/dayjs'
import { ClientError } from '../error/client-error'
import { env } from '../env'

export async function createTrip(app: FastifyInstance) {
	app.withTypeProvider<ZodTypeProvider>().post(
		'/trip/register',
		{
			schema: {
				body: z.object({
					destination: z.string({ required_error: 'Field destination is required' }).min(4),
					starts_at: z.coerce.date({ required_error: 'Field starts_at is required' }),
					ends_at: z.coerce.date({ required_error: 'Field ends_at is required' }),
					owner_name: z.string({ required_error: 'Field owner_name is required' }),
					owner_email: z.string({ required_error: 'Field owner_email is required' }).email(),
					emails_to_invite: z.array(z.string({ required_error: 'Field emails_to_invite is required' }).email()),
				}),
			},
		},
		async (request) => {
			const {
				destination,
				starts_at,
				ends_at,
				owner_name,
				owner_email,
				emails_to_invite,
			} = request.body

			if (dayjs(starts_at).isBefore(new Date())) {
				throw new ClientError('Invalid trip start date')
			}

			if (dayjs(ends_at).isBefore(new Date())) {
				throw new ClientError('Invalid trip end date')
			}

			const trip = await prisma.trip.create({
				data: {
					destination,
					starts_at,
					ends_at,
					partipants: {
						createMany: {
							data: [
								{
									name: owner_name,
									email: owner_email,
									is_owner: true,
									is_confirmed: true,
								},
								...emails_to_invite.map((email) => {
									return { email }
								}),
							],
						},
					},
				},
			})
			const formatedStartDate = dayjs(starts_at).format('LL')
			const formatedEndDate = dayjs(ends_at).format('LL')

			const confirmationLink = `${env.API_BASE_URL}/trip/register/${trip}`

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
				subject: `Confirme sua viagem para ${destination} em ${formatedStartDate}`,
				html: `
				<div style="font-family:  sans-serif; font-size: 16px; line-height: 1.6;">
   					 <p>Você solicitou a criação de uma viagem para <strong>${destination}</strong> nas datas de <strong>${formatedStartDate}</strong> até <strong>${formatedEndDate}</strong>.</p>
   					 <p></p>
   					 <p>Para confirmar sua viagem, clique no link abaixo:</p>
   					 <p></p>
   					 <p>
   					 	<a href="${confirmationLink}">Confirmar viagem</a>
   					 </p>
   					 <p></p>
   					 <p>Caso você não saiba do que se trata esse e-mail, apenas ignore esse e-mail.</p>
				</div>
				`.trim(),
			})
			console.log(nodemailer.getTestMessageUrl(message))

			return { tripId: trip.id }
		},
	)
}
