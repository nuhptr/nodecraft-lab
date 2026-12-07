/**
 * Domain error thrown when client input violates todo validation or JSON parsing rules.
 * Used by services and controllers to signal an HTTP 400 Bad Request response.
 */
export class ValidationError extends Error {
   public readonly statusCode: number = 400

   /**
    * Constructs a validation error with a human-readable explanation of the invalid input.
    * Used whenever a todo description, identifier, or request body fails validation checks.
    */
   public constructor(message: string) {
      super(message)
      this.name = "ValidationError"
   }
}

/**
 * Domain error thrown when a requested todo item identifier does not exist in storage.
 * Used by services and controllers to signal an HTTP 404 Not Found response.
 */
export class TodoNotFoundError extends Error {
   public readonly statusCode: number = 404
   public readonly todoIdentifier: number

   /**
    * Constructs a not-found error referencing the missing todo identifier.
    * Used when an update or delete operation targets a non-existent todo item.
    */
   public constructor(todoIdentifier: number) {
      super(`Todo item with identifier ${todoIdentifier} was not found.`)
      this.name = "TodoNotFoundError"
      this.todoIdentifier = todoIdentifier
   }
}
