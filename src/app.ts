import fastify from "fastify";
import { UsersRoutes } from "./routes/user.routes";
import cookie from '@fastify/cookie'
import { MealsRoutes } from "./routes/meal.routes";
export const app = fastify({
  logger: true
});
app.register(cookie);
app.register(UsersRoutes,{
  prefix: "/users"
});
app.register(MealsRoutes,{
  prefix: "/meals"
});