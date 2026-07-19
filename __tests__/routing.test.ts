import { mkdtempSync, writeFileSync } from "fs"
import { tmpdir } from "os"
import path from "path"

import { generateRoutes, walkTree } from "../src/lib"
import createRouter from "../src/router"

const routeDirectory = (source: string) => {
  const directory = mkdtempSync(path.join(tmpdir(), "express-file-routing-"))
  writeFileSync(path.join(directory, "route.js"), source)
  return directory
}

test("keeps named CommonJS handlers as named routes", async () => {
  const directory = routeDirectory("exports.get = function get() {}")

  const [route] = await generateRoutes(walkTree(directory))

  expect(typeof route.exports.get).toBe("function")
  expect(route.exports.default).toBeUndefined()
})

test("calls app.all with the Express instance as receiver", async () => {
  const directory = routeDirectory("module.exports = function wildcard() {}")
  const app = {
    all(this: unknown, url: string, handler: unknown) {
      expect(this).toBe(app)
      expect(url).toBe("/route")
      expect(typeof handler).toBe("function")
    },
  }

  await createRouter(app as never, { directory })
})
