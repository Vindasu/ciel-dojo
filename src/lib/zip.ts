// A small .zip reader using what the browser already has, so no library is needed
// and the file never leaves the device.

interface ZipEntry {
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

function readZip(buf: Uint8Array): ZipEntry[] {
  const v = new DataView(buf.buffer, buf.byteOffset, buf.byteLength)
  // The list of files is at the end, but there can be a comment of up to 64 KB after it. Search backwards.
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

/** Every file in the zip, including zips inside it. The practice book's zip has N4-listening.zip in it. */
export async function readZipDeep(buf: Uint8Array): Promise<ZipEntry[]> {
  const out: ZipEntry[] = []
  for (const e of readZip(buf)) {
    if (/\.zip$/i.test(e.name)) out.push(...(await readZipDeep(await e.data())))
    else out.push(e)
  }
  return out
}
