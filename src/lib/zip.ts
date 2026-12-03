// Minimal in-browser .zip reader (stored + deflate entries, nested zips), using the
// built-in DecompressionStream — no library and nothing leaves the device.

export interface ZipEntry {
  name: string
  data: () => Promise<Uint8Array>
}

const u16 = (v: DataView, o: number) => v.getUint16(o, true)
const u32 = (v: DataView, o: number) => v.getUint32(o, true)

function decodeName(bytes: Uint8Array, utf8: boolean) {
  if (utf8) return new TextDecoder('utf-8').decode(bytes)
  try {
    return new TextDecoder('shift_jis', { fatal: true }).decode(bytes) // Japanese Windows zips
  } catch {
    return new TextDecoder('utf-8').decode(bytes)
  }
}

async function inflate(raw: Uint8Array): Promise<Uint8Array> {
  const stream = new Blob([raw as BlobPart]).stream().pipeThrough(new DecompressionStream('deflate-raw'))
  return new Uint8Array(await new Response(stream).arrayBuffer())
}

export function readZip(buf: Uint8Array): ZipEntry[] {
  const v = new DataView(buf.buffer, buf.byteOffset, buf.byteLength)
  // end of central directory record: scan back from the end (comment can be up to 64 KB)
  let eocd = -1
  for (let i = buf.length - 22; i >= Math.max(0, buf.length - 65_557); i--)
    if (u32(v, i) === 0x06054b50) {
      eocd = i
      break
    }
  if (eocd < 0) throw new Error('Not a zip file')
  const count = u16(v, eocd + 10)
  let p = u32(v, eocd + 16)
  const out: ZipEntry[] = []
  for (let i = 0; i < count; i++) {
    if (u32(v, p) !== 0x02014b50) break
    const flags = u16(v, p + 8)
    const method = u16(v, p + 10)
    const csize = u32(v, p + 20)
    const nlen = u16(v, p + 28)
    const xlen = u16(v, p + 30)
    const clen = u16(v, p + 32)
    const local = u32(v, p + 42)
    const name = decodeName(buf.subarray(p + 46, p + 46 + nlen), (flags & 0x800) !== 0)
    p += 46 + nlen + xlen + clen
    const start = local + 30 + u16(v, local + 26) + u16(v, local + 28)
    const raw = buf.subarray(start, start + csize)
    out.push({ name, data: async () => (method === 0 ? raw : method === 8 ? inflate(raw) : Promise.reject(new Error('Unsupported zip method'))) })
  }
  return out
}

/** All files in a zip, opening zips nested inside it (the practice book zip holds N4-listening.zip). */
export async function readZipDeep(buf: Uint8Array): Promise<ZipEntry[]> {
  const out: ZipEntry[] = []
  for (const e of readZip(buf)) {
    if (/\.zip$/i.test(e.name)) out.push(...(await readZipDeep(await e.data())))
    else out.push(e)
  }
  return out
}
