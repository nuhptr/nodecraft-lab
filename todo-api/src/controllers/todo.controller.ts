import type { NextFunction, Request, Response } from "express"
import type {
   ApiResponse,
   CreateTodoInput,
   DeleteTodoInput,
   TodoItem,
   TodoServiceContract,
   UpdateTodoInput,
} from "../models/todo.model.ts"

/**
 * Translates Express HTTP requests into TodoService calls and standardized JSON envelopes.
 * Used as the HTTP presentation layer for Todo CRUD endpoints while delegating errors to middleware.
 */
export class TodoController {
   private readonly todoService: TodoServiceContract

   /** Injects the todo business service via Dependency Inversion. */
   public constructor(todoService: TodoServiceContract) {
      this.todoService = todoService
   }

   /** Handles GET requests by returning all todo items wrapped in a 200 OK JSON envelope. */
   public listTodos(
      _httpRequest: Request,
      httpResponse: Response,
      nextFunction: NextFunction,
   ): void {
      try {
         const todoItems = this.todoService.listTodos()
         const responsePayload: ApiResponse<TodoItem[]> = {
            code: 200,
            status: "OK",
            data: todoItems,
         }
         httpResponse.status(200).json(responsePayload)
      } catch (caughtError: unknown) {
         nextFunction(caughtError)
      }
   }

   /** Handles POST requests by creating a new todo item and returning a 201 CREATED envelope. */
   public createTodo(
      httpRequest: Request,
      httpResponse: Response,
      nextFunction: NextFunction,
   ): void {
      try {
         const createdTodo = this.todoService.createTodo(httpRequest.body as CreateTodoInput)
         const responsePayload: ApiResponse<TodoItem> = {
            code: 201,
            status: "CREATED",
            data: createdTodo,
         }
         httpResponse.status(201).json(responsePayload)
      } catch (caughtError: unknown) {
         nextFunction(caughtError)
      }
   }

   /** Handles PUT requests by updating an existing todo item and returning a 200 OK envelope. */
   public updateTodo(
      httpRequest: Request,
      httpResponse: Response,
      nextFunction: NextFunction,
   ): void {
      try {
         const updatedTodo = this.todoService.updateTodo(httpRequest.body as UpdateTodoInput)
         const responsePayload: ApiResponse<TodoItem> = {
            code: 200,
            status: "OK",
            data: updatedTodo,
         }
         httpResponse.status(200).json(responsePayload)
      } catch (caughtError: unknown) {
         nextFunction(caughtError)
      }
   }

   /** Handles DELETE requests by removing an existing todo item and returning a 200 OK envelope. */
   public deleteTodo(
      httpRequest: Request,
      httpResponse: Response,
      nextFunction: NextFunction,
   ): void {
      try {
         const deletedTodo = this.todoService.deleteTodo(httpRequest.body as DeleteTodoInput)
         const responsePayload: ApiResponse<TodoItem> = {
            code: 200,
            status: "OK",
            data: deletedTodo,
         }
         httpResponse.status(200).json(responsePayload)
      } catch (caughtError: unknown) {
         nextFunction(caughtError)
      }
   }
}
