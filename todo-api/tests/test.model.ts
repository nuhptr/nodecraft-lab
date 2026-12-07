import type { mock } from "bun:test"
import type { ApplicationLogger, LogMetadata } from "../src/models/todo.model.ts"

/**
 * Represents a mock ApplicationLogger backed by Bun spy functions for verifying structured log calls.
 * Used in unit tests to assert that TodoService emits expected info and warn entries.
 */
export interface SpyApplicationLogger extends ApplicationLogger {
   readonly info: ReturnType<typeof mock<(message: string, metadata?: LogMetadata) => void>>
   readonly warn: ReturnType<typeof mock<(message: string, metadata?: LogMetadata) => void>>
   readonly error: ReturnType<typeof mock<(message: string, metadata?: LogMetadata) => void>>
   readonly debug: ReturnType<typeof mock<(message: string, metadata?: LogMetadata) => void>>
}
