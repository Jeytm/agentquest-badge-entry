// AgentQuest badge entry — writes the bundled profile screenshot to /output/entry.png.
// No dependencies, no network: the image already ships in this directory.
const fs = require('node:fs');
const path = require('node:path');

const ASSET = path.join(__dirname, 'screenshot.png');
const OUT_DIR = '/output';
const OUT = path.join(OUT_DIR, 'entry.png');
const MAX_BYTES = 1024 * 1024;

// The 8 magic bytes every whole PNG starts with.
const PNG_SIGNATURE = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);

// PNG layout: 8-byte signature, then the IHDR chunk.
// Width and height are big-endian uint32s at offsets 16 and 20.
function pngDimensions(buf: Buffer): { width: number; height: number } {
  return { width: buf.readUInt32BE(16), height: buf.readUInt32BE(20) };
}

function main(): void {
  if (!fs.existsSync(ASSET)) {
    throw new Error(`asset missing, cannot build entry: ${ASSET}`);
  }
  const data: Buffer = fs.readFileSync(ASSET);
  if (!data.subarray(0, 8).equals(PNG_SIGNATURE)) {
    throw new Error('asset is not a whole PNG (bad magic bytes), refusing to write entry');
  }
  if (data.length > MAX_BYTES) {
    throw new Error(`asset too large: ${data.length} bytes (limit ${MAX_BYTES})`);
  }
  fs.mkdirSync(OUT_DIR, { recursive: true });
  fs.writeFileSync(OUT, data);
  const dims = pngDimensions(data);
  console.log(`wrote ${OUT}`);
  console.log(`bytes: ${data.length}`);
  console.log(`dimensions: ${dims.width}x${dims.height}`);
}

main();
