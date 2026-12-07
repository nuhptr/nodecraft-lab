/**
 * Formats a greeting message for the provided recipient name.
 * Used as a sample root export from the learn-npm-package library.
 */
export const sayHello = (recipientName: string): string => {
   return `Hello ${recipientName}!`
}

/**
 * Calculates the arithmetic sum of all provided numeric arguments.
 * Used as a sample variadic utility export from the learn-npm-package library.
 */
export const sum = (...numbers: number[]): number => {
   let total: number = 0
   for (const currentNumber of numbers) {
      total += currentNumber
   }
   return total
}
