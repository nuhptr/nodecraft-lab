import moment from "moment"

/**
 * Formats and logs the current timestamp using the moment development dependency.
 * Used to verify devDependency resolution during local development.
 */
const logCurrentTimestamp = (): void => {
   const currentTimestamp: string = moment().format()
   console.info(currentTimestamp)
}

logCurrentTimestamp()
