import type { CreateTodoInput, DeleteTodoInput, TodoItem, UpdateTodoInput } from "./todo.model.ts"

/**
 * Represents structured key-value context attached to application log entries.
 * Used by services, controllers, and loggers to emit machine-readable diagnostic details.
 */
export interface LogMetadata {
   readonly [key: string]: unknown
}

/**
 * Defines the logging abstraction consumed by application services and HTTP controllers.
 * Enables Dependency Inversion so Winston can be swapped for test doubles or alternative loggers.
 */
export interface ApplicationLogger {
   /**
    * Records a normal operational event for auditability and request tracing.
    * Used when CRUD operations or server lifecycle milestones complete successfully.
    */
   info(message: string, metadata?: LogMetadata): void

   /**
    * Records a recoverable client or domain warning that does not crash the server.
    * Used for validation failures, missing todo items, or unsupported HTTP methods.
    */
   warn(message: string, metadata?: LogMetadata): void

   /**
    * Records an unexpected runtime failure requiring operator investigation.
    * Used when unhandled exceptions occur while processing HTTP requests.
    */
   error(message: string, metadata?: LogMetadata): void

   /**
    * Records fine-grained diagnostic details for local development and troubleshooting.
    * Used when inspecting low-level execution steps without cluttering production logs.
    */
   debug(message: string, metadata?: LogMetadata): void
}

/**
 * Defines the persistence contract for storing and retrieving todo items.
 * Enables Dependency Inversion so business logic stays decoupled from in-memory or database storage.
 */
export interface TodoRepository {
   /**
    * Retrieves all stored todo items in insertion order.
    * Used when fulfilling list requests from the service layer.
    */
   findAll(): TodoItem[]

   /**
    * Finds a single todo item by its unique numeric identifier.
    * Used when verifying whether a target todo exists before reading or mutating it.
    */
   findById(todoIdentifier: number): TodoItem | undefined

   /**
    * Persists a new todo item and assigns it a unique auto-incrementing identifier.
    * Used when the service creates a validated todo item.
    */
   create(todoDescription: string): TodoItem

   /**
    * Updates the description of an existing todo item if it exists in storage.
    * Used when the service applies validated modifications to a todo item.
    */
   update(todoIdentifier: number, todoDescription: string): TodoItem | undefined

   /**
    * Removes an existing todo item from storage and returns the deleted record if found.
    * Used when the service deletes a todo item requested by a client.
    */
   delete(todoIdentifier: number): TodoItem | undefined
}

/**
 * Defines the application business-logic contract for managing todo items.
 * Used by HTTP controllers to execute validated CRUD use-cases without coupling to concrete services.
 */
export interface TodoServiceContract {
   /**
    * Returns all available todo items and records an operational log entry.
    * Used by the controller when handling GET requests.
    */
   listTodos(): TodoItem[]

   /**
    * Validates and creates a new todo item.
    * Used by the controller when handling POST requests.
    */
   createTodo(input: CreateTodoInput): TodoItem

   /**
    * Validates and updates an existing todo item by identifier.
    * Used by the controller when handling PUT requests.
    */
   updateTodo(input: UpdateTodoInput): TodoItem

   /**
    * Validates and deletes an existing todo item by identifier.
    * Used by the controller when handling DELETE requests.
    */
   deleteTodo(input: DeleteTodoInput): TodoItem
}
