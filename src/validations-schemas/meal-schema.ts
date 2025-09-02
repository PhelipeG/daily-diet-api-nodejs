import z from "zod";

export const createMealSchema = z.object({
  name: z.string().min(2).max(100),
  description: z.string().min(10).max(500),
  is_on_diet: z.boolean(),
  // date: z.coerce.date(),
});
export const updateMealSchema = z.object({
  name: z.string(),
  description: z.string(),
  is_on_diet: z.boolean(),
});

export const paramsMealSchema = z.object({
  mealId: z.string().uuid(),
});
