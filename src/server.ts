import fastify from 'fastify'
import { createTrip } from './routes/createTrip'
import {
	serializerCompiler,
	validatorCompiler,
} from 'fastify-type-provider-zod'

const app = fastify()

app.setValidatorCompiler(validatorCompiler)
app.setSerializerCompiler(serializerCompiler)

app.register(createTrip)

app.listen({ port: 6666 }).then(() => {
	console.log('server running')
})
