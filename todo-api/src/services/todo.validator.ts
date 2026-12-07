import { ValidationError, type ApplicationLogger } from "../models/todo.model.ts"

/**
 * Ensures a todo description is a non-empty string after trimming surrounding whitespace.
 * Used by TodoService create and update workflows before touching the repository.
 */
export function validateTodoDescription(
   rawTodoDescription: unknown,
   operationName: string,
   logger: ApplicationLogger,
): string {
   if (typeof rawTodoDescription !== "string") {
      logger.warn("Rejected non-string todo description", {
         operation: operationName,
         receivedType: typeof rawTodoDescription,
      })
      throw new ValidationError("Todo description must be a non-empty string.")
   }

   const trimmedTodoDescription = rawTodoDescription.trim()

   if (trimmedTodoDescription.length === 0) {
      logger.warn("Rejected empty todo description", { operation: operationName })
      throw new ValidationError("Todo description must be a non-empty string.")
   }

   return trimmedTodoDescription
}

/**
 * Ensures a todo identifier is a positive integer before repository lookup or mutation.
 * Used by TodoService update and delete workflows to guard against invalid identifiers.
 */
export function validateTodoIdentifier(
   rawIdentifier: unknown,
   operationName: string,
   logger: ApplicationLogger,
): number {
   if (
      typeof rawIdentifier !== "number" ||
      !Number.isInteger(rawIdentifier) ||
      rawIdentifier <= 0
   ) {
      logger.warn("Rejected invalid todo identifier", {
         operation: operationName,
         receivedIdentifier: rawIdentifier,
      })
      throw new ValidationError("Todo identifier must be a positive integer.")
   }

   return rawIdentifier
}
