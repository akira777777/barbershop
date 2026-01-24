import { cpSync } from 'fs';
import { join, dirname } from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

const source = join(__dirname, 'backend', 'node_modules', '@prisma', 'client');
const dest = join(__dirname, 'netlify', 'functions', 'node_modules', '@prisma', 'client');

try {
  cpSync(source, dest, { recursive: true });
  console.log('✅ Prisma Client copied successfully');
} catch (error) {
  console.error('❌ Error copying Prisma Client:', error.message);
  process.exit(1);
}
