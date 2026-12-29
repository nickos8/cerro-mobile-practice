import { join } from 'node:path';
import { createApp } from './src/app.js';

const dataFile = join(import.meta.dirname, 'data.json');

// 127.0.0.1 keeps the server private to this laptop. The emulator reaches it at 10.0.2.2.
createApp({ dataFile }).listen(3000, '127.0.0.1', (error) => {
  if (error) throw error;
  console.log('Fake server is running on http://localhost:3000');
});
