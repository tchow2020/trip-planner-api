import type { FastifyInstance } from "fastify"
import fastify from "fastify"
import { ClientError } from "./error/client-error"
import { ZodError } from "zod"


type FastifyErrorHandler = FastifyInstance['errorHandler']


export const errorHandler: FastifyErrorHandler = (error, request, reply) => {
    console.log(error)

    if (error instanceof SyntaxError) {
        return reply.status(400).send({
            message: error.message
        })
    }

    if (error instanceof ZodError) {
        return reply.status(400).send({
            message: 'Invalid Input',
            erros: error.flatten().fieldErrors
        })
    }

    if (error instanceof ClientError) {
        return reply.status(400).send({
            message: error.message
        })
    }

    return reply.status(500).send({ message: "Internal error server" })
}