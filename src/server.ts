import cors from '@fastify/cors'
import fastify from 'fastify'
import {
	serializerCompiler,
	validatorCompiler,
} from 'fastify-type-provider-zod'
import { confirmParticipant } from './routes/confirm-participant'
import { confirmTrip } from './routes/confirm-trip'
import { createActivity } from './routes/create-activity'
import { createLink } from './routes/create-link'
import { createTrip } from './routes/createTrip'
import { getActivities } from './routes/get-activities'
import { getlinks } from './routes/get-links'

const app = fastify()

app.register(cors, {
	origin: true,
})

app.setValidatorCompiler(validatorCompiler)
app.setSerializerCompiler(serializerCompiler)

app.register(createTrip)
app.register(confirmTrip)
app.register(confirmParticipant)
app.register(createActivity)
app.register(getActivities)
app.register(createLink)
app.register(getlinks)

app.listen({ port: 6666 }).then(() => {
	console.log('server running')
})
