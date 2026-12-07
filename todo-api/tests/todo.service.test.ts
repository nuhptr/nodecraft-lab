import { beforeEach, describe, expect, test } from "bun:test"
import { TodoNotFoundError, ValidationError } from "../src/models/todo.model.ts"
import { InMemoryTodoRepository } from "../src/repositories/in-memory-todo.repository.ts"
import { TodoService } from "../src/services/todo.service.ts"
import { createSpyLogger } from "./test-helpers.ts"
import type { SpyApplicationLogger } from "./test.model.ts"

describe("TodoService", () => {
   let repository: InMemoryTodoRepository
   let spyLogger: SpyApplicationLogger
   let todoService: TodoService

   beforeEach(() => {
      repository = new InMemoryTodoRepository(["Initial Task"])
      spyLogger = createSpyLogger()
      todoService = new TodoService(repository, spyLogger)
   })

   test("lists todos and logs the retrieved count", () => {
      const todoItems = todoService.listTodos()

      expect(todoItems).toEqual([{ id: 1, todo: "Initial Task" }])
      expect(spyLogger.info).toHaveBeenCalledTimes(1)
      expect(spyLogger.info).toHaveBeenCalledWith("Listed todo items", {
         operation: "listTodos",
         totalCount: 1,
      })
   })

   test("creates a trimmed todo item and emits a structured info log", () => {
      const createdTodo = todoService.createTodo({ todo: "   Write clean TypeScript   " })

      expect(createdTodo).toEqual({ id: 2, todo: "Write clean TypeScript" })
      expect(spyLogger.info).toHaveBeenCalledWith("Created todo item", {
         operation: "createTodo",
         todoIdentifier: 2,
         todo: "Write clean TypeScript",
      })
   })

   test("throws ValidationError and logs a warning when creating an empty todo", () => {
      expect(() => todoService.createTodo({ todo: "   " })).toThrow(ValidationError)
      expect(spyLogger.warn).toHaveBeenCalledTimes(1)
      expect(spyLogger.warn).toHaveBeenCalledWith("Rejected empty todo description", {
         operation: "createTodo",
      })
   })

   test("updates an existing todo item and logs the updated record", () => {
      const updatedTodo = todoService.updateTodo({ id: 1, todo: "  Updated Task  " })

      expect(updatedTodo).toEqual({ id: 1, todo: "Updated Task" })
      expect(spyLogger.info).toHaveBeenCalledWith("Updated todo item", {
         operation: "updateTodo",
         todoIdentifier: 1,
         todo: "Updated Task",
      })
   })

   test("throws ValidationError and logs a warning when updating with an invalid identifier", () => {
      expect(() => todoService.updateTodo({ id: 0, todo: "Valid description" })).toThrow(
         ValidationError,
      )
      expect(spyLogger.warn).toHaveBeenCalledWith("Rejected invalid todo identifier", {
         operation: "updateTodo",
         receivedIdentifier: 0,
      })
   })

   test("throws TodoNotFoundError and logs a warning when updating a missing todo", () => {
      expect(() => todoService.updateTodo({ id: 42, todo: "Updated Task" })).toThrow(
         TodoNotFoundError,
      )
      expect(spyLogger.warn).toHaveBeenCalledWith("Attempted to update non-existent todo item", {
         operation: "updateTodo",
         todoIdentifier: 42,
      })
   })

   test("deletes an existing todo item and logs the deleted record", () => {
      const deletedTodo = todoService.deleteTodo({ id: 1 })

      expect(deletedTodo).toEqual({ id: 1, todo: "Initial Task" })
      expect(repository.findAll()).toEqual([])
      expect(spyLogger.info).toHaveBeenCalledWith("Deleted todo item", {
         operation: "deleteTodo",
         todoIdentifier: 1,
         todo: "Initial Task",
      })
   })

   test("throws TodoNotFoundError and logs a warning when deleting a missing todo", () => {
      expect(() => todoService.deleteTodo({ id: 77 })).toThrow(TodoNotFoundError)
      expect(spyLogger.warn).toHaveBeenCalledWith("Attempted to delete non-existent todo item", {
         operation: "deleteTodo",
         todoIdentifier: 77,
      })
   })
})
