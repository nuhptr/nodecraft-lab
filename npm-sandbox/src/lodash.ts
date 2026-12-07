import lodash from "lodash"

/**
 * Converts a sample full name string to uppercase using lodash.
 * Used to demonstrate third-party runtime dependency usage with TypeScript types.
 */
const logUppercaseName = (): void => {
   const sourceName: string = "Adi Nugraha Putra"
   const uppercaseName: string = lodash.upperCase(sourceName)

   console.info(uppercaseName)
}

logUppercaseName()
