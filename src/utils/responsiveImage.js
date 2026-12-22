import variants from '../data/imageVariants.json'

// Encode each path segment: some filenames contain spaces or non-Latin characters.
const encodePath = (path) => path.split('/').map(encodeURIComponent).join('/')

export function imageSrcSet(src) {
  const images = variants[src]
  if (!images || images.length < 2) return undefined
  return images.map((image) => `${encodePath(image.src)} ${image.width}w`).join(', ')
}
