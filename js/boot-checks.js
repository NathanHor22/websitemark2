// CRC-32/ISO-HDLC over the UTF-8 content served to the repository reader.
// Reference values are independent of the current payload. Recalculate with
// node:zlib crc32 when intentionally replacing a bundled manual.
const references = { gamefrontendskills: '72C45392', hardwareagent: 'C072199B' };

function crc32(bytes) {
  let crc = 0xffffffff;
  for (const byte of bytes) {
    crc ^= byte;
    for (let i = 0; i < 8; i++) crc = (crc >>> 1) ^ ((crc & 1) ? 0xedb88320 : 0);
  }
  return ((~crc) >>> 0).toString(16).padStart(8, '0').toUpperCase();
}

export function inspectManuals(manuals) {
  const encoder = new TextEncoder();
  return Object.entries(references).map(([name, expected]) => {
    const bytes = encoder.encode(manuals[name] ?? '');
    const blocks = [];
    for (let offset = 0; offset < bytes.length; offset += 64) {
      const chunk = bytes.subarray(offset, offset + 64);
      blocks.push({ offset, size: chunk.length, checksum: crc32(chunk) });
    }
    const checksum = crc32(bytes);
    return { name, blocks, checksum, expected, ok: checksum === expected };
  });
}
