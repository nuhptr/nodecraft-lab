import {
   TodoNotFoundError,
   type ApplicationLogger,
   type CreateTodoInput,
   type DeleteTodoInput,
   type TodoItem,
   type TodoRepository,
   type TodoServiceContract,
   type UpdateTodoInput,
} from "../models/todo.model.ts"
import { validateTodoDescription, validateTodoIdentifier } from "./todo.validator.ts"

/**
 * Coordinates business rules, input validation, persistence delegation, and structured logging for todos.
 * Used by the HTTP controller to execute all todo CRUD use-cases consistently.
 */
export class TodoService implements TodoServiceContract {
   private readonly repository: TodoRepository
   private readonly logger: ApplicationLogger

   /**
    * Injects the persistence repository and structured logger dependencies.
    * Used during server wiring and unit tests to enforce Dependency Inversion.
    */
   public constructor(repository: TodoRepository, logger: ApplicationLogger) {
      this.repository = repository
      this.logger = logger
   }

   /**
    * Retrieves all todo items from the repository and logs the count returned.
    * Used when clients request the current list of todo items.
    */
   public listTodos(): TodoItem[] {
      const todoItems = this.repository.findAll()
      this.logger.info("Listed todo items", {
         operation: "listTodos",
         totalCount: todoItems.length,
      })
      return todoItems
   }

   /**
    * Validates the todo description, persists a new todo item, and logs the creation event.
    * Used when clients submit a new todo item via POST.
    */
   public createTodo(input: CreateTodoInput): TodoItem {
      const normalizedTodo = validateTodoDescription(input?.todo, "createTodo", this.logger)
      const createdTodo = this.repository.create(normalizedTodo)

      this.logger.info("Created todo item", {
         operation: "createTodo",
         todoIdentifier: createdTodo.id,
         todo: createdTodo.todo,
      })

      return createdTodo
   }

   /**
    * Validates the identifier and updated description, modifies the stored todo, and logs the outcome.
    * Used when clients update an existing todo item via PUT.
    */
   public updateTodo(input: UpdateTodoInput): TodoItem {
      const validatedIdentifier = validateTodoIdentifier(input?.id, "updateTodo", this.logger)
      const normalizedTodo = validateTodoDescription(input?.todo, "updateTodo", this.logger)
      const updatedTodo = this.repository.update(validatedIdentifier, normalizedTodo)

      if (!updatedTodo) {
         this.logger.warn("Attempted to update non-existent todo item", {
            operation: "updateTodo",
            todoIdentifier: validatedIdentifier,
         })
         throw new TodoNotFoundError(validatedIdentifier)
      }

      this.logger.info("Updated todo item", {
         operation: "updateTodo",
         todoIdentifier: updatedTodo.id,
         todo: updatedTodo.todo,
      })

      return updatedTodo
   }

   /**
    * Validates the target identifier, deletes the stored todo item, and logs the deletion event.
    * Used when clients delete an existing todo item via DELETE.
    */
   public deleteTodo(input: DeleteTodoInput): TodoItem {
      const validatedIdentifier = validateTodoIdentifier(input?.id, "deleteTodo", this.logger)
      const deletedTodo = this.repository.delete(validatedIdentifier)

      if (!deletedTodo) {
         this.logger.warn("Attempted to delete non-existent todo item", {
            operation: "deleteTodo",
            todoIdentifier: validatedIdentifier,
         })
         throw new TodoNotFoundError(validatedIdentifier)
      }

      this.logger.info("Deleted todo item", {
         operation: "deleteTodo",
         todoIdentifier: deletedTodo.id,
         todo: deletedTodo.todo,
      })

      return deletedTodo
   }
}
