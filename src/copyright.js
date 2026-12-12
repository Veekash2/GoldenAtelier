import exifr from 'exifr'

// Automatic checks run on every upload, to catch photos the seller probably didn't take.
// They can't prove ownership: they decide whether a photo goes live straight away or waits
// for a person at The Golden Atelier to review it.

export const MIN_LONG_SIDE = 2000 // originals from a camera or phone are usually 3000px+
const DUPLICATE_DISTANCE = 6 // how similar two photo fingerprints must be to count as the same photo

const loadImage = (src) =>
  new Promise((resolve, reject) => {
    const img = new Image()
    img.onload = () => resolve(img)
    img.onerror = () => reject(new Error('That file is not an image we can read'))
    img.src = src
  })

// Perceptual "difference hash": a 64-bit fingerprint that stays nearly the same when a photo is
// resized, re-saved or lightly edited, so re-uploads of the same picture can be spotted.
function fingerprint(img) {
  const c = document.createElement('canvas')
  c.width = 9
  c.height = 8
  const g = c.getContext('2d')
  g.drawImage(img, 0, 0, 9, 8)
  const d = g.getImageData(0, 0, 9, 8).data
  const grey = (x, y) => {
    const i = (y * 9 + x) * 4
    return d[i] * 0.299 + d[i + 1] * 0.587 + d[i + 2] * 0.114
  }
  let bits = ''
  for (let y = 0; y < 8; y++) for (let x = 0; x < 8; x++) bits += grey(x, y) > grey(x + 1, y) ? '1' : '0'
  return bits
}

const distance = (a, b) => {
  let n = 0
  for (let i = 0; i < a.length; i++) if (a[i] !== b[i]) n++
  return n
}

const fmtDate = (d) => (d instanceof Date && !isNaN(d) ? d.toLocaleDateString('en-ZA', { day: 'numeric', month: 'short', year: 'numeric' }) : null)

// Reads the original file: camera data (EXIF), real size and fingerprint.
export async function inspectPhoto(file) {
  const url = URL.createObjectURL(file)
  try {
    const img = await loadImage(url)
    let exif = null
    try {
      exif = await exifr.parse(file, ['Make', 'Model', 'DateTimeOriginal', 'Software', 'Artist', 'Copyright'])
    } catch {
      exif = null
    }
    const camera = [exif?.Make, exif?.Model].filter(Boolean).join(' ').replace(/\s+/g, ' ').trim()
    return {
      width: img.naturalWidth,
      height: img.naturalHeight,
      camera: camera || null,
      taken: fmtDate(exif?.DateTimeOriginal),
      software: exif?.Software || null,
      artist: exif?.Artist || exif?.Copyright || null,
      hash: fingerprint(img),
      fileSize: file.size,
    }
  } finally {
    URL.revokeObjectURL(url)
  }
}

// Turns the inspection into pass/warn results. Any warning sends the photo to manual review.
export function checkPhoto(info, existingUploads, sellerName) {
  const results = []

  results.push(
    info.camera
      ? { ok: true, key: 'camera', label: `Camera data found: ${info.camera}${info.taken ? `, taken ${info.taken}` : ''}` }
      : { ok: false, key: 'camera', label: 'No camera data (EXIF) found. Screenshots and images saved from the web usually have none.' },
  )

  const longSide = Math.max(info.width, info.height)
  results.push(
    longSide >= MIN_LONG_SIDE
      ? { ok: true, key: 'size', label: `Full resolution: ${info.width} × ${info.height}px` }
      : { ok: false, key: 'size', label: `Low resolution (${info.width} × ${info.height}px). Originals are usually ${MIN_LONG_SIDE}px+ on the long side.` },
  )

  const dupe = existingUploads.find((u) => u.check?.hash && distance(u.check.hash, info.hash) <= DUPLICATE_DISTANCE)
  results.push(
    !dupe
      ? { ok: true, key: 'duplicate', label: 'Not a copy of any photo already listed' }
      : dupe.photographer === sellerName
        ? { ok: false, key: 'duplicate', label: `You've already listed this photo as “${dupe.title}”.` }
        : { ok: false, key: 'duplicate', label: `Looks like “${dupe.title}”, already listed by another photographer.` },
  )

  if (info.artist && sellerName && !info.artist.toLowerCase().includes(sellerName.toLowerCase().split(' ')[0])) {
    results.push({ ok: false, key: 'artist', label: `The file says it belongs to “${info.artist}”, not ${sellerName}.` })
  }

  return results
}

// Links a reviewer can use to search the web for the same image.
export const REVERSE_SEARCH = [
  { name: 'Google Lens', url: 'https://lens.google.com/' },
  { name: 'TinEye', url: 'https://tineye.com/' },
]
