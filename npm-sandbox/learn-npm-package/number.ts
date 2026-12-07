/**
 * Returns the smaller of two numeric values.
 * Used as a sample subpath export from learn-npm-package/number.
 */
export const min = (firstNumber: number, secondNumber: number): number => {
   if (firstNumber < secondNumber) {
      return firstNumber
   }
   return secondNumber
}

/**
 * Returns the larger of two numeric values.
 * Used as a sample subpath export from learn-npm-package/number.
 */
export const max = (firstNumber: number, secondNumber: number): number => {
   if (firstNumber > secondNumber) {
      return firstNumber
   }
   return secondNumber
}
