import { createHash } from 'node:crypto'
import { mkdir, stat, writeFile } from 'node:fs/promises'
import path from 'node:path'
import sharp from 'sharp'
import { projectsData } from '../src/data/projects.js'

// Keep this list in sync with photographs used outside the project galleries.
const extraImages = [
  '/images/Contemporary house 340/k1.webp',
  '/images/home-1.jpg',
  '/images/home-2.jpg',
  '/images/B3.jpg',
  '/images/C1.jpg',
  '/images/8.jpg',
  '/images/orazgali-mansion/Кухня Столовая Оразгали 13.jpg',
]

const images = [...new Set([
  ...projectsData.flatMap((project) => [project.preview, ...project.images]),
  ...extraImages,
])].sort()
const outputDir = 'public/images/responsive'
await mkdir(outputDir, { recursive: true })
const manifest = {}

// Limit concurrency to avoid large memory spikes when processing original photos.
for (let start = 0; start < images.length; start += 4) {
  await Promise.all(images.slice(start, start + 4).map(async (src) => {
    const input = path.join('public', src)
    const original = await stat(input)
    const meta = await sharp(input).metadata()
    const width = meta.orientation >= 5 && meta.orientation <= 8 ? meta.height : meta.width
    if (!width) throw new Error(`Unable to read dimensions: ${src}`)

    const hash = createHash('sha256').update(src).digest('hex').slice(0, 16)
    const candidates = []
    for (const target of [480, 960, 1440]) {
      if (target >= width) continue
      const output = await sharp(input).rotate().resize({ width: target }).webp({ quality: 80 }).toBuffer()
      if (output.length >= original.size) continue
      const filename = `${hash}-${target}.webp`
      await writeFile(path.join(outputDir, filename), output)
      candidates.push({ src: `/images/responsive/${filename}`, width: target })
    }
    candidates.push({ src, width })
    manifest[src] = candidates
  }))
  console.log(`Processed ${Math.min(start + 4, images.length)} / ${images.length}`)
}

// Sort keys so regeneration produces stable diffs.
const ordered = Object.fromEntries(Object.entries(manifest).sort(([a], [b]) => a.localeCompare(b)))
await writeFile('src/data/imageVariants.json', `${JSON.stringify(ordered, null, 2)}\n`)
