import type { TodoItem, TodoRepository } from "../models/todo.model.ts"

/**
 * Default seed descriptions loaded into a fresh in-memory repository when no custom seed list is supplied.
 * Used to provide immediate sample data when starting the study-case Todo API server.
 */
export const DEFAULT_SEED_TODOS: readonly string[] = [
   "Learn Node.js",
   "Add Winston Logging",
   "Write Bun Tests",
]

/**
 * Stores todo items in memory with stable auto-incrementing numeric identifiers.
 * Used as the default persistence adapter for local development and fast automated testing.
 */
export class InMemoryTodoRepository implements TodoRepository {
   private readonly todoStore: Map<number, TodoItem>
   private nextIdentifier: number

   /**
    * Initializes the in-memory store with optional seed todo descriptions.
    * Used when booting the server with sample data or creating isolated empty repositories in tests.
    */
   public constructor(initialSeedTodos: readonly string[] = DEFAULT_SEED_TODOS) {
      this.todoStore = new Map<number, TodoItem>()
      this.nextIdentifier = 1

      for (const seedDescription of initialSeedTodos) {
         this.create(seedDescription)
      }
   }

   /**
    * Returns a shallow-copied array of all stored todo items in creation order.
    * Used by the service layer to answer list queries without exposing internal map references.
    */
   public findAll(): TodoItem[] {
      return Array.from(this.todoStore.values(), (storedTodo) => ({ ...storedTodo }))
   }

   /**
    * Looks up a single todo item by its numeric identifier.
    * Used to check existence or retrieve a specific todo item safely.
    */
   public findById(todoIdentifier: number): TodoItem | undefined {
      const storedTodo = this.todoStore.get(todoIdentifier)
      return storedTodo ? { ...storedTodo } : undefined
   }

   /**
    * Inserts a new todo item with the next auto-incrementing identifier.
    * Used when persisting a newly validated todo item.
    */
   public create(todoDescription: string): TodoItem {
      const createdTodo: TodoItem = {
         id: this.nextIdentifier,
         todo: todoDescription,
      }

      this.todoStore.set(createdTodo.id, createdTodo)
      this.nextIdentifier += 1

      return { ...createdTodo }
   }

   /**
    * Replaces the description of an existing todo item while preserving its identifier.
    * Used when updating a todo item; returns undefined if the identifier is not present.
    */
   public update(todoIdentifier: number, todoDescription: string): TodoItem | undefined {
      if (!this.todoStore.has(todoIdentifier)) {
         return undefined
      }

      const updatedTodo: TodoItem = {
         id: todoIdentifier,
         todo: todoDescription,
      }

      this.todoStore.set(todoIdentifier, updatedTodo)

      return { ...updatedTodo }
   }

   /**
    * Removes an existing todo item from memory and returns the removed record.
    * Used when deleting a todo item; returns undefined if the identifier is not present.
    */
   public delete(todoIdentifier: number): TodoItem | undefined {
      const existingTodo = this.todoStore.get(todoIdentifier)

      if (!existingTodo) {
         return undefined
      }

      this.todoStore.delete(todoIdentifier)

      return { ...existingTodo }
   }
}
