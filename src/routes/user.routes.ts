import { FastifyInstance } from "fastify";
import { knex } from "../database";
import { createUserSchema } from "../validations-schemas/user-schema";
import { randomUUID } from "node:crypto";

export async function UsersRoutes(app: FastifyInstance) {
  app.post("/sign-in", async (request, reply) => {
    let sessionId = request.cookies.sessionId;

    if (!sessionId) {
      sessionId = randomUUID();
      reply.setCookie("session_id", sessionId, {
        path: "/",
        maxAge: 60 * 60 * 24 * 7, // 1 week(7 days)
      });
    }
    const existingSession = await knex("users")
      .where("session_id", sessionId)
      .first();

    if (existingSession) {
      sessionId = randomUUID();
      reply.setCookie("session_id", sessionId, {
        path: "/",
        maxAge: 60 * 60 * 24 * 7,
      });
    }

    const { name, email } = createUserSchema.parse(request.body);

    const userByEmail = await knex("users").where("email", email).first();

    if (userByEmail) {
      return reply.status(400).send({
        message: "User already exists",
      });
    }

    // Create user in the database
    await knex("users").insert({
      id: randomUUID(),
      name,
      email,
      session_id: sessionId,
    });
    return reply.status(201).send();
  });
}
