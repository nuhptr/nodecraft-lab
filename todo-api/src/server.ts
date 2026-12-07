import http, { type Server } from "node:http"
import express, { type Express } from "express"
import { TodoController } from "./controllers/todo.controller.ts"
import {
   DOCS_ENDPOINT_PATH,
   OPENAPI_SPEC_ENDPOINT_PATH,
   serveOpenApiSpec,
   serveScalarDocs,
} from "./docs.ts"
import { WinstonApplicationLogger } from "./logger.ts"
import {
   createErrorHandler,
   createMethodNotAllowedHandler,
   createNotFoundHandler,
   requireJsonObjectBody,
} from "./middleware/error.middleware.ts"
import type { TodoServerDependencies } from "./models/server.model.ts"
import { InMemoryTodoRepository } from "./repositories/in-memory-todo.repository.ts"
import { TodoService } from "./services/todo.service.ts"

const TODO_ROUTE_PATHS: readonly string[] = ["/", "/todos"]
const ALLOWED_TODO_METHODS = "GET, POST, PUT, DELETE"
const ALLOWED_DOCS_METHODS = "GET"

/**
 * Composes MVC layers and Express middleware into a configured Todo API Express application.
 * Used by `createTodoServer` and tests that need direct access to the Express app instance.
 */
export function createTodoApp(dependencies: TodoServerDependencies = {}): Express {
   const logger = dependencies.logger ?? WinstonApplicationLogger.fromOptions()
   const repository = dependencies.repository ?? new InMemoryTodoRepository()
   const todoService = dependencies.todoService ?? new TodoService(repository, logger)
   const todoController = dependencies.todoController ?? new TodoController(todoService)
   const todoApp = express()

   todoApp.disable("x-powered-by")
   todoApp.use(express.json({ limit: "1mb" }))

   const todoMethodNotAllowedHandler = createMethodNotAllowedHandler(ALLOWED_TODO_METHODS, logger)
   for (const routePath of TODO_ROUTE_PATHS) {
      todoApp
         .route(routePath)
         .get(todoController.listTodos.bind(todoController))
         .post(requireJsonObjectBody, todoController.createTodo.bind(todoController))
         .put(requireJsonObjectBody, todoController.updateTodo.bind(todoController))
         .delete(requireJsonObjectBody, todoController.deleteTodo.bind(todoController))
         .all(todoMethodNotAllowedHandler)
   }

   const docsMethodNotAllowedHandler = createMethodNotAllowedHandler(ALLOWED_DOCS_METHODS, logger)
   todoApp.route(DOCS_ENDPOINT_PATH).get(serveScalarDocs).all(docsMethodNotAllowedHandler)
   todoApp.route(OPENAPI_SPEC_ENDPOINT_PATH).get(serveOpenApiSpec).all(docsMethodNotAllowedHandler)

   todoApp.use(createNotFoundHandler(logger))
   todoApp.use(createErrorHandler(logger))

   return todoApp
}

/**
 * Wraps the configured Express application in an unstarted Node.js HTTP server instance.
 * Used both by the standalone entrypoint and by HTTP integration tests binding to ephemeral ports.
 */
export function createTodoServer(dependencies: TodoServerDependencies = {}): Server {
   return http.createServer(createTodoApp(dependencies))
}

if (import.meta.main) {
   const serverPort = Number(process.env.PORT ?? 3000)
   const applicationLogger = WinstonApplicationLogger.fromOptions({
      enableFileTransport: process.env.ENABLE_FILE_LOGS === "true",
   })
   const todoServer = createTodoServer({ logger: applicationLogger })

   todoServer.listen(serverPort, () => {
      applicationLogger.info("Todo API server started", {
         port: serverPort,
         endpoints: ["/", "/todos", "/docs", "/openapi.json"],
      })
   })
}
