import { createHash } from 'node:crypto'
import { readdirSync, readFileSync, statSync, writeFileSync } from 'node:fs'
import { join, resolve } from 'node:path'
import type { Plugin } from 'vite'

/** Writes sw.js after a build, listing every built file. Its version is a hash
    of their contents, so any change to the app is a new version. */
export function serviceWorker(): Plugin {
  let outDir = ''
  return {
    name: 'service-worker',
    apply: 'build',
    configResolved(config) {
      outDir = resolve(config.root, config.build.outDir)
    },
    closeBundle() {
      const template = readFileSync(
        new URL('./serviceWorker.js', import.meta.url),
        'utf8',
      )
      const files = readdirSync(outDir, { recursive: true, encoding: 'utf8' })
        .map((file) => file.replaceAll('\\', '/'))
        .filter((file) => statSync(join(outDir, file)).isFile())
        .filter((file) => file !== 'sw.js')
        .sort()
      const hash = createHash('sha256').update(template)
      for (const file of files) {
        hash.update(file).update(readFileSync(join(outDir, file)))
      }
      // The page is asked for by its folder, not as index.html.
      const urls = files.map((file) => (file === 'index.html' ? './' : file))
      writeFileSync(
        join(outDir, 'sw.js'),
        template
          .replace('__VERSION__', hash.digest('hex').slice(0, 12))
          .replace("['__FILES__']", JSON.stringify(urls)),
      )
    },
  }
}
