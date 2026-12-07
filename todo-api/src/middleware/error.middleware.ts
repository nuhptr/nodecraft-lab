import type { ErrorRequestHandler, NextFunction, Request, RequestHandler, Response } from "express"
import {
   TodoNotFoundError,
   ValidationError,
   type ApiResponse,
   type ApplicationLogger,
} from "../models/todo.model.ts"

/** Checks whether an Express error originated from malformed JSON body parsing. */
function isMalformedJsonError(caughtError: unknown): caughtError is SyntaxError {
   return (
      caughtError instanceof SyntaxError &&
      "status" in caughtError &&
      caughtError.status === 400 &&
      "body" in caughtError
   )
}

/** Rejects mutation requests whose parsed body is missing, null, primitive, or an array. */
export function requireJsonObjectBody(
   httpRequest: Request,
   _httpResponse: Response,
   nextFunction: NextFunction,
): void {
   const parsedBody: unknown = httpRequest.body
   if (typeof parsedBody !== "object" || parsedBody === null || Array.isArray(parsedBody)) {
      nextFunction(new ValidationError("Request body must be a JSON object."))
      return
   }
   nextFunction()
}

/** Builds an Express 405 Method Not Allowed handler with the required Allow header. */
export function createMethodNotAllowedHandler(
   allowedMethods: string,
   logger: ApplicationLogger,
): RequestHandler {
   return (httpRequest: Request, httpResponse: Response): void => {
      logger.warn("Received unsupported HTTP method", {
         method: httpRequest.method,
         pathname: httpRequest.path,
      })
      const payload: ApiResponse = {
         code: 405,
         status: "METHOD_NOT_ALLOWED",
         error: `HTTP method ${httpRequest.method} is not allowed on ${httpRequest.path}.`,
      }
      httpResponse.setHeader("Allow", allowedMethods).status(405).json(payload)
   }
}

/** Builds an Express 404 Not Found fallback handler for unregistered endpoints. */
export function createNotFoundHandler(logger: ApplicationLogger): RequestHandler {
   return (httpRequest: Request, httpResponse: Response): void => {
      logger.warn("Requested unknown endpoint", {
         method: httpRequest.method,
         pathname: httpRequest.path,
      })
      const payload: ApiResponse = {
         code: 404,
         status: "NOT_FOUND",
         error: `Endpoint ${httpRequest.path} was not found.`,
      }
      httpResponse.status(404).json(payload)
   }
}

/** Builds the centralized Express error middleware mapping parse and domain errors to JSON. */
export function createErrorHandler(logger: ApplicationLogger): ErrorRequestHandler {
   return (
      caughtError: unknown,
      httpRequest: Request,
      httpResponse: Response,
      _nextFunction: NextFunction,
   ): void => {
      if (isMalformedJsonError(caughtError)) {
         logger.warn("Failed to parse JSON request body", {
            method: httpRequest.method,
            pathname: httpRequest.path,
            reason: caughtError.message,
         })
         const payload: ApiResponse = {
            code: 400,
            status: "BAD_REQUEST",
            error: "Request body must contain valid JSON.",
         }
         httpResponse.status(400).json(payload)
         return
      }
      if (caughtError instanceof ValidationError) {
         const payload: ApiResponse = {
            code: caughtError.statusCode,
            status: "BAD_REQUEST",
            error: caughtError.message,
         }
         httpResponse.status(caughtError.statusCode).json(payload)
         return
      }
      if (caughtError instanceof TodoNotFoundError) {
         const payload: ApiResponse = {
            code: caughtError.statusCode,
            status: "NOT_FOUND",
            error: caughtError.message,
         }
         httpResponse.status(caughtError.statusCode).json(payload)
         return
      }
      logger.error("Unexpected error while handling todo HTTP request", {
         method: httpRequest.method,
         pathname: httpRequest.path,
         errorMessage: caughtError instanceof Error ? caughtError.message : String(caughtError),
      })
      const payload: ApiResponse = {
         code: 500,
         status: "INTERNAL_SERVER_ERROR",
         error: "An unexpected internal server error occurred.",
      }
      httpResponse.status(500).json(payload)
   }
}
