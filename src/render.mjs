// Renders src/page.html to entry.png (1024x1024) with headless Chrome. Run once locally; main.ts then just copies the PNG,
// so the program stays offline and byte-identical across runs.
import { execFileSync } from 'node:child_process';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { dirname, join } from 'node:path';

const here = dirname(fileURLToPath(import.meta.url));
const chrome = process.env.CHROME ?? 'C:/Program Files/Google/Chrome/Application/chrome.exe';
const out = join(here, '..', 'entry.png');
const page = pathToFileURL(join(here, 'page.html')).href;

execFileSync(chrome, [
  '--headless=new', '--disable-gpu', '--hide-scrollbars', '--force-device-scale-factor=1',
  '--window-size=1024,1024', '--virtual-time-budget=2000', `--screenshot=${out}`, page,
], { stdio: 'inherit' });
console.log('wrote', out);
