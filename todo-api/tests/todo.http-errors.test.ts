import { afterAll, beforeEach, describe, expect, test } from "bun:test"
import type { Server } from "node:http"
import type { ApiResponse } from "../src/models/todo.model.ts"
import { InMemoryTodoRepository } from "../src/repositories/in-memory-todo.repository.ts"
import { createTodoServer } from "../src/server.ts"
import { SilentTestLogger, closeServer, startServerOnEphemeralPort } from "./test-helpers.ts"

describe("Todo HTTP API Integration — Error Handling", () => {
   let activeServer: Server | undefined
   let baseUrl: string

   beforeEach(async () => {
      if (activeServer) {
         await closeServer(activeServer)
      }

      activeServer = createTodoServer({
         repository: new InMemoryTodoRepository(["Learn Node.js"]),
         logger: new SilentTestLogger(),
      })
      baseUrl = await startServerOnEphemeralPort(activeServer)
   })

   afterAll(async () => {
      if (activeServer) {
         await closeServer(activeServer)
      }
   })

   test("returns 400 BAD_REQUEST for invalid JSON payloads", async () => {
      const httpResponse = await fetch(`${baseUrl}/todos`, {
         method: "POST",
         headers: { "Content-Type": "application/json" },
         body: "{invalid-json",
      })
      const responsePayload = (await httpResponse.json()) as ApiResponse

      expect(httpResponse.status).toBe(400)
      expect(responsePayload.code).toBe(400)
      expect(responsePayload.status).toBe("BAD_REQUEST")
   })

   test("returns 400 BAD_REQUEST when todo description is empty", async () => {
      const httpResponse = await fetch(`${baseUrl}/todos`, {
         method: "POST",
         headers: { "Content-Type": "application/json" },
         body: JSON.stringify({ todo: "   " }),
      })
      const responsePayload = (await httpResponse.json()) as ApiResponse

      expect(httpResponse.status).toBe(400)
      expect(responsePayload).toEqual({
         code: 400,
         status: "BAD_REQUEST",
         error: "Todo description must be a non-empty string.",
      })
   })

   test("returns 404 NOT_FOUND when deleting an unknown todo identifier", async () => {
      const httpResponse = await fetch(`${baseUrl}/todos`, {
         method: "DELETE",
         headers: { "Content-Type": "application/json" },
         body: JSON.stringify({ id: 999 }),
      })
      const responsePayload = (await httpResponse.json()) as ApiResponse

      expect(httpResponse.status).toBe(404)
      expect(responsePayload).toEqual({
         code: 404,
         status: "NOT_FOUND",
         error: "Todo item with identifier 999 was not found.",
      })
   })

   test("returns 404 NOT_FOUND for unknown request paths", async () => {
      const httpResponse = await fetch(`${baseUrl}/unknown-route`)
      const responsePayload = (await httpResponse.json()) as ApiResponse

      expect(httpResponse.status).toBe(404)
      expect(responsePayload.code).toBe(404)
      expect(responsePayload.status).toBe("NOT_FOUND")
   })

   test("returns 405 METHOD_NOT_ALLOWED for unsupported HTTP methods", async () => {
      const httpResponse = await fetch(`${baseUrl}/todos`, { method: "PATCH" })
      const responsePayload = (await httpResponse.json()) as ApiResponse

      expect(httpResponse.status).toBe(405)
      expect(httpResponse.headers.get("allow")).toBe("GET, POST, PUT, DELETE")
      expect(responsePayload.code).toBe(405)
      expect(responsePayload.status).toBe("METHOD_NOT_ALLOWED")
   })

   test("returns 405 METHOD_NOT_ALLOWED with Allow: GET on /docs", async () => {
      const httpResponse = await fetch(`${baseUrl}/docs`, { method: "POST" })
      const responsePayload = (await httpResponse.json()) as ApiResponse

      expect(httpResponse.status).toBe(405)
      expect(httpResponse.headers.get("allow")).toBe("GET")
      expect(responsePayload.status).toBe("METHOD_NOT_ALLOWED")
   })

   test("returns 400 BAD_REQUEST when mutation body is missing", async () => {
      const httpResponse = await fetch(`${baseUrl}/todos`, { method: "POST" })
      const responsePayload = (await httpResponse.json()) as ApiResponse

      expect(httpResponse.status).toBe(400)
      expect(responsePayload.status).toBe("BAD_REQUEST")
   })
})
