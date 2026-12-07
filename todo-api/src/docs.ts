import { readFile } from "node:fs/promises"
import type { NextFunction, Request, Response } from "express"

export const DOCS_ENDPOINT_PATH = "/docs"
export const OPENAPI_SPEC_ENDPOINT_PATH = "/openapi.json"
const OPENAPI_SPEC_FILE_URL = new URL("../openapi.json", import.meta.url)

/**
 * Generates the interactive Scalar API reference HTML document bound to the local OpenAPI spec URL.
 * Used by the `/docs` HTTP endpoint so developers can browse and test endpoints directly in the browser.
 */
export function buildScalarDocsHtml(openApiSpecPath = OPENAPI_SPEC_ENDPOINT_PATH): string {
   return `<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <title>Todo API — Scalar Reference</title>
  </head>
  <body>
    <script id="api-reference" data-url="${openApiSpecPath}"></script>
    <script src="https://cdn.jsdelivr.net/npm/@scalar/api-reference"></script>
  </body>
</html>`
}

/**
 * Loads the raw OpenAPI 3.0.3 specification JSON text from disk.
 * Used by the `/openapi.json` endpoint to serve the machine-readable schema consumed by Scalar and API clients.
 */
export async function readOpenApiSpecJson(): Promise<string> {
   return readFile(OPENAPI_SPEC_FILE_URL, "utf8")
}

/**
 * Serves the interactive Scalar API reference HTML page for `GET /docs`.
 * Used by the Express application to expose browser-based API documentation.
 */
export function serveScalarDocs(_httpRequest: Request, httpResponse: Response): void {
   httpResponse.status(200).type("text/html; charset=utf-8").send(buildScalarDocsHtml())
}

/**
 * Serves the raw OpenAPI 3.0.3 JSON specification for `GET /openapi.json`.
 * Used by Scalar UI and external API clients to inspect endpoint schemas.
 */
export async function serveOpenApiSpec(
   _httpRequest: Request,
   httpResponse: Response,
   nextFunction: NextFunction,
): Promise<void> {
   try {
      const openApiSpecJson = await readOpenApiSpecJson()
      httpResponse.status(200).type("application/json; charset=utf-8").send(openApiSpecJson)
   } catch (caughtError: unknown) {
      nextFunction(caughtError)
   }
}
