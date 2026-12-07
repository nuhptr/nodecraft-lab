import { writeFileSync } from "node:fs"

/**
 * Writes text content synchronously to the specified file path on disk.
 * Used by sandbox scripts to demonstrate local module exports and file output.
 */
export const writeToFile = (filePath: string, content: string): void => {
   writeFileSync(filePath, content)
}
