import path from "node:path"
import winston, { type Logger } from "winston"
import DailyRotateFile from "winston-daily-rotate-file"
import type { LoggerOptions } from "./models/logger.model.ts"
import type { ApplicationLogger, LogMetadata } from "./models/todo.model.ts"

/**
 * Creates a configured Winston logger emitting timestamped JSON entries to the console and optional rotating files.
 * Used as the default structured logging backend for the Todo API server.
 */
export function createWinstonLogger(options: LoggerOptions = {}): Logger {
   const logLevel = options.level ?? process.env.LOG_LEVEL ?? "info"
   const enableFileTransport = options.enableFileTransport ?? false
   const logDirectory = options.logDirectory ?? path.resolve(process.cwd(), "logs")

   const transports: winston.transport[] = [new winston.transports.Console()]

   const dailyRotateFileTransport = new DailyRotateFile({
      dirname: logDirectory,
      filename: "todo-api-%DATE%.log",
      datePattern: "YYYY-MM-DD",
      zippedArchive: true,
      maxSize: "10m",
      maxFiles: "14d",
   })

   if (enableFileTransport) {
      transports.push(dailyRotateFileTransport)
   }

   return winston.createLogger({
      level: logLevel,
      format: winston.format.combine(winston.format.timestamp(), winston.format.json()),
      transports,
   })
}

/**
 * Adapts a Winston Logger instance to the domain ApplicationLogger interface.
 * Used across the application so services and controllers remain decoupled from Winston internals.
 */
export class WinstonApplicationLogger implements ApplicationLogger {
   private readonly winstonLogger: Logger

   /**
    * Initializes the adapter with an injected Winston logger or a default configured instance.
    * Used during server composition and dependency injection.
    */
   public constructor(winstonLogger: Logger = createWinstonLogger()) {
      this.winstonLogger = winstonLogger
   }

   /**
    * Builds a WinstonApplicationLogger directly from LoggerOptions.
    * Used when callers want to customize log level or file rotation without creating a Winston instance manually.
    */
   public static fromOptions(options: LoggerOptions = {}): WinstonApplicationLogger {
      return new WinstonApplicationLogger(createWinstonLogger(options))
   }

   /**
    * Writes an informational structured log entry through Winston.
    * Used to trace successful business operations and HTTP lifecycle events.
    */
   public info(message: string, metadata?: LogMetadata): void {
      this.winstonLogger.info(message, metadata)
   }

   /**
    * Writes a warning structured log entry through Winston.
    * Used to record client validation errors, missing resources, or disallowed methods.
    */
   public warn(message: string, metadata?: LogMetadata): void {
      this.winstonLogger.warn(message, metadata)
   }

   /**
    * Writes an error structured log entry through Winston.
    * Used to capture unexpected server exceptions and diagnostic stack traces.
    */
   public error(message: string, metadata?: LogMetadata): void {
      this.winstonLogger.error(message, metadata)
   }

   /**
    * Writes a debug structured log entry through Winston.
    * Used for detailed diagnostic output when verbose logging is enabled.
    */
   public debug(message: string, metadata?: LogMetadata): void {
      this.winstonLogger.debug(message, metadata)
   }
}
