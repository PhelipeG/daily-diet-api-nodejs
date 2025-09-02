import { FastifyInstance } from "fastify";
import { knex } from "../database";
import { randomUUID } from "node:crypto";
import {
  createMealSchema,
  paramsMealSchema,
  updateMealSchema,
} from "../validations-schemas/meal-schema";
import { checkSessionIdExists } from "../middlewares/check-session-id-exists";

export function MealsRoutes(app: FastifyInstance) {
  app.post(
    "/create",
    {
      preHandler: [checkSessionIdExists],
    },
    async (request, reply) => {
      const { name, description, is_on_diet } = createMealSchema.parse(
        request.body
      );

      if (!name || !description || !is_on_diet) {
        return reply.status(400).send({ error: "All fields are required" });
      }

      if (!request.user?.id) {
        return reply.status(401).send({ error: "User not authenticated" });
      }

      const mealResult = await knex("meals").insert({
        id: randomUUID(),
        name,
        description,
        is_on_diet: is_on_diet,
        user_id: request.user.id,
        date: new Date().getTime(),
      });
      return reply.status(201).send(mealResult[0]);
    }
  );
  app.get(
    "/list-meals",
    {
      preHandler: [checkSessionIdExists],
    },
    async (request, reply) => {
      if (!request.user?.id) {
        return reply.status(401).send({ error: "User not authenticated" });
      }
      const mealList = await knex("meals")
        .select()
        .where({ user_id: request.user?.id })
        .orderBy("date", "desc");
      return reply.send({ mealList });
    }
  );
  app.get(
    "/:mealId",
    {
      preHandler: [checkSessionIdExists],
    },
    async (request, reply) => {
      const { mealId } = paramsMealSchema.parse(request.params);
      const meal = await knex("meals").where({ id: mealId }).first();
      if (!meal) {
        return reply.status(404).send({ error: "Meal not found" });
      }
      return reply.send({ meal });
    }
  );
  app.delete(
    "/:mealId",
    {
      preHandler: [checkSessionIdExists],
    },
    async (request, reply) => {
      const { mealId } = paramsMealSchema.parse(request.params);

      const meal = await knex("meals").where({ id: mealId }).first();
      if (!meal) {
        return reply.status(404).send({ error: "Meal not found" });
      }
      await knex("meals").where({ id: mealId }).delete();

      return reply.status(204).send({ message: "Meal deleted successfully" });
    }
  );
  app.put(
    "/:mealId",
    {
      preHandler: [checkSessionIdExists],
    },
    async (request, reply) => {
      const { mealId } = paramsMealSchema.parse(request.params);

      const { name, description, is_on_diet } = updateMealSchema.parse(
        request.body
      );

      const meal = await knex("meals").where({ id: mealId }).first();
      if (!meal) {
        return reply.status(404).send({ error: "Meal not found" });
      }

      await knex("meals")
        .where({ id: mealId })
        .update({ name, description, is_on_diet, date: new Date().getTime() });

      return reply.status(200).send({ message: "Meal updated successfully" });
    }
  );
  app.get(
    "/metrics",
    {
      preHandler: [checkSessionIdExists],
    },
    async (request, reply) => {
      if (!request.user?.id) {
        return reply.status(401).send({ error: "User not authenticated" });
      }
      const totalMeals = await knex("meals")
        .where({ user_id: request.user.id })
        .orderBy("date", "asc")

      const totalMealsOnDiet = await knex("meals").where({
        user_id: request.user?.id,
        is_on_diet: true
      }).count('id',{ as : 'total'}).first()

       const totalMealsOffDiet = await knex("meals").where({
        user_id: request.user?.id,
        is_on_diet: false
      }).count('id',{ as : 'total'}).first()

      //pegando a melhor sequência 
      const bestSequence = totalMeals.reduce((acc, meal) => {
        if (meal.is_on_diet) {
          acc.current += 1;
          acc.best = Math.max(acc.best, acc.current); // Math.max serve para encontrar a melhor sequência
        } else {
          acc.current = 0;
        }
        return acc;
      }, { current: 0, best: 0 }).best

      return reply.send({
        totalMeals: totalMeals.length,
        totalMealsOnDiet: totalMealsOnDiet?.total,
        totalMealsOffDiet: totalMealsOffDiet?.total,
        bestSequence
      });
    }
  );
}
