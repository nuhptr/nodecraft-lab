import { writeToFile } from "../write.ts"

/**
 * Demonstrates importing a named export from a parent TypeScript module to write a log file.
 * Used to verify relative ES module imports across directories.
 */
const runExportExample = (): void => {
   writeToFile("export.log", "Belajar Export ")
}

runExportExample()
