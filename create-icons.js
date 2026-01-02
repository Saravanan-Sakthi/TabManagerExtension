const fs = require('fs');
const path = require('path');

// Create icons directory
const iconsDir = path.join(__dirname, 'icons');
if (!fs.existsSync(iconsDir)) {
  fs.mkdirSync(iconsDir);
}

// Simple PNG creator function
// Creates a minimal valid PNG file with a colored square
function createSimplePNG(size, filepath) {
  // PNG header
  const pngSignature = Buffer.from([0x89, 0x50, 0x4E, 0x47, 0x0D, 0x0A, 0x1A, 0x0A]);
  
  // IHDR chunk (image header)
  const width = size;
  const height = size;
  const ihdrData = Buffer.alloc(13);
  ihdrData.writeUInt32BE(width, 0);
  ihdrData.writeUInt32BE(height, 4);
  ihdrData[8] = 8;  // bit depth
  ihdrData[9] = 6;  // color type (RGBA)
  ihdrData[10] = 0; // compression
  ihdrData[11] = 0; // filter
  ihdrData[12] = 0; // interlace
  
  const ihdrChunk = createChunk('IHDR', ihdrData);
  
  // Create image data (blue square with white tab icon shape)
  const imageData = Buffer.alloc(size * size * 4);
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const idx = (y * width + x) * 4;
      
      // Background: subtle blue
      let r = 0, g = 122, b = 255, a = 255;
      
      // Draw simple tab shapes (white)
      const centerX = width / 2;
      const centerY = height / 2;
      const tabWidth = width * 0.6;
      const tabHeight = height * 0.15;
      
      // Three stacked tabs
      for (let i = 0; i < 3; i++) {
        const offsetY = centerY - tabHeight + (i * tabHeight * 0.7);
        const offsetX = centerX - tabWidth / 2 + (i * width * 0.05);
        
        if (x >= offsetX && x <= offsetX + tabWidth &&
            y >= offsetY && y <= offsetY + tabHeight) {
          r = 255; g = 255; b = 255; // White tabs
          a = 255 - (i * 30); // Slight transparency for depth
        }
      }
      
      imageData[idx] = r;
      imageData[idx + 1] = g;
      imageData[idx + 2] = b;
      imageData[idx + 3] = a;
    }
  }
  
  // Compress image data (simple DEFLATE)
  const zlib = require('zlib');
  
  // Add filter bytes (0 = no filter) for each scanline
  const rawData = Buffer.alloc(size * size * 4 + size);
  for (let y = 0; y < size; y++) {
    rawData[y * (size * 4 + 1)] = 0; // filter type
    imageData.copy(rawData, y * (size * 4 + 1) + 1, y * size * 4, (y + 1) * size * 4);
  }
  
  const compressedData = zlib.deflateSync(rawData, { level: 9 });
  const idatChunk = createChunk('IDAT', compressedData);
  
  // IEND chunk (end of image)
  const iendChunk = createChunk('IEND', Buffer.alloc(0));
  
  // Combine all chunks
  const png = Buffer.concat([pngSignature, ihdrChunk, idatChunk, iendChunk]);
  
  fs.writeFileSync(filepath, png);
  console.log(`✓ Created ${path.basename(filepath)} (${size}x${size})`);
}

function createChunk(type, data) {
  const length = Buffer.alloc(4);
  length.writeUInt32BE(data.length, 0);
  
  const typeBuffer = Buffer.from(type, 'ascii');
  
  // Calculate CRC32
  const crc = crc32(Buffer.concat([typeBuffer, data]));
  const crcBuffer = Buffer.alloc(4);
  crcBuffer.writeUInt32BE(crc >>> 0, 0);
  
  return Buffer.concat([length, typeBuffer, data, crcBuffer]);
}

// CRC32 calculation
function crc32(buffer) {
  let crc = 0xFFFFFFFF;
  for (let i = 0; i < buffer.length; i++) {
    crc ^= buffer[i];
    for (let j = 0; j < 8; j++) {
      crc = (crc >>> 1) ^ (0xEDB88320 & -(crc & 1));
    }
  }
  return (crc ^ 0xFFFFFFFF) >>> 0;
}

// Create all three icon sizes
console.log('Creating PNG icons...\n');
createSimplePNG(16, path.join(iconsDir, 'icon16.png'));
createSimplePNG(48, path.join(iconsDir, 'icon48.png'));
createSimplePNG(128, path.join(iconsDir, 'icon128.png'));

console.log('\n✅ All icons created successfully!');
console.log('📁 Location: ' + iconsDir);
