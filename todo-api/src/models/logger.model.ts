/**
 * Configures Winston logger behavior such as minimum log level and optional daily file rotation.
 * Used by server startup and tests to tailor logging verbosity and output destinations.
 */
export interface LoggerOptions {
   readonly level?: string
   readonly enableFileTransport?: boolean
   readonly logDirectory?: string
}
