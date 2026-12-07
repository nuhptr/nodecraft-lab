import { afterAll, beforeEach, describe, expect, test } from "bun:test"
import type { Server } from "node:http"
import type { ApiResponse, TodoItem } from "../src/models/todo.model.ts"
import { InMemoryTodoRepository } from "../src/repositories/in-memory-todo.repository.ts"
import { createTodoServer } from "../src/server.ts"
import { SilentTestLogger, closeServer, startServerOnEphemeralPort } from "./test-helpers.ts"

describe("Todo HTTP API Integration — CRUD & Docs", () => {
   let activeServer: Server | undefined
   let baseUrl: string

   beforeEach(async () => {
      if (activeServer) {
         await closeServer(activeServer)
      }

      activeServer = createTodoServer({
         repository: new InMemoryTodoRepository(["Learn Node.js", "Add Winston Logging"]),
         logger: new SilentTestLogger(),
      })
      baseUrl = await startServerOnEphemeralPort(activeServer)
   })

   afterAll(async () => {
      if (activeServer) {
         await closeServer(activeServer)
      }
   })

   test("executes full CRUD lifecycle across /todos and / endpoints", async () => {
      const initialListResponse = await fetch(`${baseUrl}/todos`)
      const initialListPayload = (await initialListResponse.json()) as ApiResponse<TodoItem[]>

      expect(initialListResponse.status).toBe(200)
      expect(initialListPayload.data).toEqual([
         { id: 1, todo: "Learn Node.js" },
         { id: 2, todo: "Add Winston Logging" },
      ])

      const createResponse = await fetch(`${baseUrl}/todos`, {
         method: "POST",
         headers: { "Content-Type": "application/json" },
         body: JSON.stringify({ todo: "Write Bun Tests" }),
      })
      const createPayload = (await createResponse.json()) as ApiResponse<TodoItem>

      expect(createResponse.status).toBe(201)
      expect(createPayload.data).toEqual({ id: 3, todo: "Write Bun Tests" })

      const updateResponse = await fetch(`${baseUrl}/`, {
         method: "PUT",
         headers: { "Content-Type": "application/json" },
         body: JSON.stringify({ id: 3, todo: "Write Bun HTTP Tests" }),
      })
      const updatePayload = (await updateResponse.json()) as ApiResponse<TodoItem>

      expect(updateResponse.status).toBe(200)
      expect(updatePayload.data).toEqual({ id: 3, todo: "Write Bun HTTP Tests" })

      const deleteResponse = await fetch(`${baseUrl}/todos`, {
         method: "DELETE",
         headers: { "Content-Type": "application/json" },
         body: JSON.stringify({ id: 3 }),
      })
      const deletePayload = (await deleteResponse.json()) as ApiResponse<TodoItem>

      expect(deleteResponse.status).toBe(200)
      expect(deletePayload.data).toEqual({ id: 3, todo: "Write Bun HTTP Tests" })

      const finalListResponse = await fetch(`${baseUrl}/`)
      const finalListPayload = (await finalListResponse.json()) as ApiResponse<TodoItem[]>

      expect(finalListResponse.status).toBe(200)
      expect(finalListPayload.data).toHaveLength(2)
   })

   test("serves Scalar interactive HTML documentation at GET /docs", async () => {
      const docsResponse = await fetch(`${baseUrl}/docs`)
      const docsHtml = await docsResponse.text()

      expect(docsResponse.status).toBe(200)
      expect(docsResponse.headers.get("content-type")).toContain("text/html")
      expect(docsHtml).toContain("@scalar/api-reference")
      expect(docsHtml).toContain('data-url="/openapi.json"')
   })

   test("serves the OpenAPI 3.0.3 schema at GET /openapi.json", async () => {
      const specResponse = await fetch(`${baseUrl}/openapi.json`)
      const specPayload = (await specResponse.json()) as {
         openapi: string
         paths: Record<string, unknown>
      }

      expect(specResponse.status).toBe(200)
      expect(specResponse.headers.get("content-type")).toContain("application/json")
      expect(specPayload.openapi).toBe("3.0.3")
      expect(specPayload.paths["/todos"]).toBeDefined()
   })
})
