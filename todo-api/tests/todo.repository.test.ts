import { beforeEach, describe, expect, test } from "bun:test"
import {
   DEFAULT_SEED_TODOS,
   InMemoryTodoRepository,
} from "../src/repositories/in-memory-todo.repository.ts"

describe("InMemoryTodoRepository", () => {
   let repository: InMemoryTodoRepository

   beforeEach(() => {
      repository = new InMemoryTodoRepository()
   })

   test("seeds default todos with sequential numeric identifiers", () => {
      const storedTodos = repository.findAll()

      expect(storedTodos).toEqual([
         { id: 1, todo: DEFAULT_SEED_TODOS[0]! },
         { id: 2, todo: DEFAULT_SEED_TODOS[1]! },
         { id: 3, todo: DEFAULT_SEED_TODOS[2]! },
      ])
   })

   test("supports initializing with an empty seed list", () => {
      const emptyRepository = new InMemoryTodoRepository([])

      expect(emptyRepository.findAll()).toEqual([])
   })

   test("finds an existing todo by identifier and returns undefined when missing", () => {
      expect(repository.findById(2)).toEqual({ id: 2, todo: "Add Winston Logging" })
      expect(repository.findById(999)).toBeUndefined()
   })

   test("creates a new todo with a monotonically increasing identifier even after deletions", () => {
      repository.delete(3)
      const createdTodo = repository.create("Deploy Todo API")

      expect(createdTodo).toEqual({ id: 4, todo: "Deploy Todo API" })
      expect(repository.findById(4)).toEqual({ id: 4, todo: "Deploy Todo API" })
   })

   test("updates an existing todo and returns undefined for an unknown identifier", () => {
      const updatedTodo = repository.update(1, "Master Node.js HTTP")

      expect(updatedTodo).toEqual({ id: 1, todo: "Master Node.js HTTP" })
      expect(repository.findById(1)).toEqual({ id: 1, todo: "Master Node.js HTTP" })
      expect(repository.update(999, "Does Not Exist")).toBeUndefined()
   })

   test("deletes an existing todo and returns undefined on repeated or unknown deletions", () => {
      const deletedTodo = repository.delete(2)

      expect(deletedTodo).toEqual({ id: 2, todo: "Add Winston Logging" })
      expect(repository.findById(2)).toBeUndefined()
      expect(repository.delete(2)).toBeUndefined()
   })
})
