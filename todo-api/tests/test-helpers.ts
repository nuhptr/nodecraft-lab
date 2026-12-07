import { mock } from "bun:test"
import type { Server } from "node:http"
import type { AddressInfo } from "node:net"
import type { ApplicationLogger, LogMetadata } from "../src/models/todo.model.ts"
import type { SpyApplicationLogger } from "./test.model.ts"

/**
 * Creates a fresh spy-backed ApplicationLogger for each unit test case.
 * Used to keep log call assertions isolated across TodoService test runs.
 */
export function createSpyLogger(): SpyApplicationLogger {
   return {
      info: mock((_message: string, _metadata?: LogMetadata) => {}),
      warn: mock((_message: string, _metadata?: LogMetadata) => {}),
      error: mock((_message: string, _metadata?: LogMetadata) => {}),
      debug: mock((_message: string, _metadata?: LogMetadata) => {}),
   }
}

/**
 * Provides a no-op logger implementation to keep HTTP integration test stdout quiet.
 * Used when booting ephemeral test servers that do not need console log output.
 */
export class SilentTestLogger implements ApplicationLogger {
   /** Discards informational log messages during HTTP integration tests. */
   public info(_message: string, _metadata?: LogMetadata): void {}

   /** Discards warning log messages during HTTP integration tests. */
   public warn(_message: string, _metadata?: LogMetadata): void {}

   /** Discards error log messages during HTTP integration tests. */
   public error(_message: string, _metadata?: LogMetadata): void {}

   /** Discards debug log messages during HTTP integration tests. */
   public debug(_message: string, _metadata?: LogMetadata): void {}
}

/**
 * Starts an HTTP server on an ephemeral localhost port and resolves its base URL.
 * Used by integration tests to run isolated HTTP requests against a real Node.js server.
 */
export function startServerOnEphemeralPort(todoServer: Server): Promise<string> {
   return new Promise((resolve, reject) => {
      todoServer.once("error", reject)
      todoServer.listen(0, "127.0.0.1", () => {
         const serverAddress = todoServer.address() as AddressInfo
         resolve(`http://127.0.0.1:${serverAddress.port}`)
      })
   })
}

/**
 * Closes a running Node.js HTTP server cleanly so test processes exit promptly.
 * Used during test teardown to release ephemeral TCP ports.
 */
export function closeServer(todoServer: Server): Promise<void> {
   return new Promise((resolve, reject) => {
      todoServer.close((closeError?: Error) => {
         if (closeError) {
            reject(closeError)
            return
         }
         resolve()
      })
   })
}
