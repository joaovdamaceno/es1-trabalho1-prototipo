import fs from 'node:fs';
import fsp from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import PDFDocument from 'pdfkit';
import { prototypeScreens, screenshotFileName } from './prototype-routes.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const projectRoot = path.resolve(__dirname, '..');
const screenshotsDir = path.join(projectRoot, 'screenshots');
const outputDir = path.join(projectRoot, 'output');
const outputFile = path.join(outputDir, 'telas-trabalho-2-suprimentos.pdf');

const pageOptions = {
  size: 'A4',
  layout: 'landscape',
  margin: 28,
};

const createPdf = async () => {
  await fsp.mkdir(outputDir, { recursive: true });

  const missingScreenshots = [];
  for (const [index, screen] of prototypeScreens.entries()) {
    const filePath = path.join(screenshotsDir, screenshotFileName(index, screen));
    if (!fs.existsSync(filePath)) {
      missingScreenshots.push(filePath);
    }
  }

  if (missingScreenshots.length > 0) {
    throw new Error(
      `Screenshots ausentes. Rode "npm run screenshots" antes do PDF.\n${missingScreenshots.join('\n')}`
    );
  }

  const doc = new PDFDocument(pageOptions);
  const stream = fs.createWriteStream(outputFile);
  doc.pipe(stream);

  prototypeScreens.forEach((screen, index) => {
    if (index > 0) {
      doc.addPage(pageOptions);
    }

    const filePath = path.join(screenshotsDir, screenshotFileName(index, screen));
    const pageWidth = doc.page.width;
    const pageHeight = doc.page.height;
    const margin = pageOptions.margin;
    const titleHeight = 34;

    doc
      .font('Helvetica-Bold')
      .fontSize(18)
      .fillColor('#2f241c')
      .text(screen.title, margin, margin, {
        width: pageWidth - margin * 2,
        align: 'center',
      });

    doc.image(filePath, margin, margin + titleHeight, {
      fit: [pageWidth - margin * 2, pageHeight - margin * 2 - titleHeight],
      align: 'center',
      valign: 'top',
    });
  });

  doc.end();

  await new Promise((resolve, reject) => {
    stream.on('finish', resolve);
    stream.on('error', reject);
  });

  console.log(`PDF gerado em: ${outputFile}`);
};

createPdf().catch((error) => {
  console.error(error);
  process.exit(1);
});
