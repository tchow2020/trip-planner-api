import type { FastifyInstance } from 'fastify'
import type { ZodTypeProvider } from 'fastify-type-provider-zod'
import { z } from 'zod'
import { prisma } from '../lib/prisma'
import { ClientError } from '../error/client-error'

export async function confirmParticipant(app: FastifyInstance) {
	app.withTypeProvider<ZodTypeProvider>().get(
		'/participants/:participantId/confirm',
		{
			schema: {
				params: z.object({
					participantId: z.string().uuid(),
				}),
			},
		},
		async (request, reply) => {
			const { participantId } = request.params

			const participant = await prisma.partipant.findUnique({
				where: {
					id: participantId,
				},
			})

			if (!participant) {
				throw new ClientError('Participant not found!')
			}

			if (participant.is_confirmed) {
				return reply.redirect(
					`http://localhost:3000/trips/${participant.tripId}`,
				)
			}

			await prisma.partipant.update({
				where: {
					id: participantId,
				},
				data: {
					is_confirmed: true,
				},
			})
			console.log(`Participante ${participant.email} confirmou a viagem!`)
			return reply.redirect(`http://localhost:3000/trips/${participant.tripId}`) //Deve redirecionar para o front em caso da viagem já ter sido confirmada!
		},
	)
}
