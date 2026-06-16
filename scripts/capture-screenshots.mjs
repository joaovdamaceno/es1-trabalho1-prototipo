import { chromium } from 'playwright';
import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { prototypeScreens, screenshotFileName } from './prototype-routes.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const projectRoot = path.resolve(__dirname, '..');
const screenshotsDir = path.join(projectRoot, 'screenshots');
const baseUrl = (process.env.BASE_URL || 'http://localhost:5173').replace(/\/$/, '');

const printLayoutCss = `
  html, body, #root {
    height: auto !important;
    min-height: 100% !important;
    overflow: visible !important;
  }

  .h-screen {
    height: auto !important;
    min-height: 100vh !important;
  }

  .overflow-hidden,
  main {
    overflow: visible !important;
  }

  aside {
    min-height: 100vh !important;
  }
`;

const waitForScreen = async (page, screen) => {
  await page.waitForLoadState('domcontentloaded');
  await page.waitForTimeout(700);

  const title = page.getByRole('heading', { name: screen.title, exact: false }).first();
  const titleCount = await title.count();
  if (titleCount > 0) {
    await title.waitFor({ state: 'visible', timeout: 5000 });
  }
};

const capture = async () => {
  await fs.mkdir(screenshotsDir, { recursive: true });

  const browser = await chromium.launch({ headless: true });
  const page = await browser.newPage({
    viewport: { width: 1440, height: 1100 },
    deviceScaleFactor: 1,
  });

  for (const [index, screen] of prototypeScreens.entries()) {
    const url = `${baseUrl}${screen.path}`;
    const filePath = path.join(screenshotsDir, screenshotFileName(index, screen));

    console.log(`Capturando ${screen.title}: ${url}`);
    await page.goto(url, { waitUntil: 'networkidle' });
    await waitForScreen(page, screen);
    await page.addStyleTag({ content: printLayoutCss });
    await page.screenshot({ path: filePath, fullPage: true });
  }

  await browser.close();
  console.log(`Screenshots salvos em: ${screenshotsDir}`);
};

capture().catch(async (error) => {
  console.error(error);
  process.exit(1);
});
