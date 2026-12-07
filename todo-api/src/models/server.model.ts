import type { TodoController } from "../controllers/todo.controller.ts"
import type { ApplicationLogger, TodoRepository, TodoServiceContract } from "./todo.model.ts"

/**
 * Optional dependency overrides accepted by `createTodoApp` and `createTodoServer` for custom wiring.
 * Used to inject custom repositories, silent loggers, or mock services without modifying server setup.
 */
export interface TodoServerDependencies {
   readonly repository?: TodoRepository
   readonly logger?: ApplicationLogger
   readonly todoService?: TodoServiceContract
   readonly todoController?: TodoController
}
