import { sayHello, sum } from "learn-npm-package"
import { max, min } from "learn-npm-package/number"

/**
 * Exercises the greeting and numeric utility exports from the local learn-npm-package module.
 * Used to verify package subpath exports and TypeScript resolution.
 */
const runPackageExample = (): void => {
   const greetingMessage: string = sayHello("World")
   console.log(greetingMessage)
   console.log(sum(1, 2, 3, 4, 5))

   console.info(max(1, 2))
   console.info(min(1, 2))
}

runPackageExample()
