export { TodoNotFoundError, ValidationError } from "./todo.errors.ts"
export type {
   ApplicationLogger,
   LogMetadata,
   TodoRepository,
   TodoServiceContract,
} from "./todo.contracts.ts"

/**
 * Represents a persisted todo item returned by the Todo API.
 * Used across repository, service, and controller layers to ensure a consistent domain contract.
 */
export interface TodoItem {
   readonly id: number
   readonly todo: string
}

/**
 * Defines the input payload required to create a new todo item.
 * Used by the controller when parsing POST requests and by the service during creation validation.
 */
export interface CreateTodoInput {
   readonly todo: string
}

/**
 * Defines the input payload required to update an existing todo item.
 * Used by the controller when parsing PUT requests and by the service during update validation.
 */
export interface UpdateTodoInput {
   readonly id: number
   readonly todo: string
}

/**
 * Defines the input payload required to remove an existing todo item.
 * Used by the controller when parsing DELETE requests and by the service during deletion validation.
 */
export interface DeleteTodoInput {
   readonly id: number
}

/**
 * Standardizes all JSON HTTP response envelopes produced by the Todo API.
 * Used by the controller so clients always receive consistent status codes, labels, and payloads.
 */
export interface ApiResponse<TData = unknown> {
   readonly code: number
   readonly status: string
   readonly data?: TData
   readonly error?: string
}
