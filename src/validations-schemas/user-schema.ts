import z from "zod";
// This schema validates the data for creating a new user
export const createUserSchema = z.object({
  email: z.string().email().min(4),
  name: z.string().min(2).max(100),
});