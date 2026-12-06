import fs from 'node:fs/promises'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const root = path.dirname(path.dirname(fileURLToPath(import.meta.url)))
const files = [
  ['explainerMarkdown', 'content/articles/ai-explainer-video-tutorial.md'],
  ['blenderMarkdown', 'content/articles/3d-animated-videos-ai-blender.md'],
]
const exports = await Promise.all(files.map(async ([name, file]) => {
  const contents = await fs.readFile(path.join(root, file), 'utf8')
  return `export const ${name} = ${JSON.stringify(contents)};`
}))
await fs.writeFile(path.join(root, 'src/articles.generated.js'), `${exports.join('\n')}\n`)
