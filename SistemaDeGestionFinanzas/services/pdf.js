// services/pdf.js
import puppeteer from 'puppeteer';

const delay = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

let browserInstance = null;

async function getBrowser() {
  if (!browserInstance) {
    browserInstance = await puppeteer.launch({
      headless: true,
      args: [
        '--no-sandbox',
        '--disable-setuid-sandbox',
        '--font-render-hinting=none',
        '--disable-dev-shm-usage', // Recommended for Docker/low memory envs
      ],
    });

    // Handle disconnects
    browserInstance.on('disconnected', () => {
      console.log('Browser disconnected. Clearing instance.');
      browserInstance = null;
    });
  }
  return browserInstance;
}

export async function initBrowser() {
  if (!browserInstance) {
    console.log('🚀 Pre-launching Puppeteer browser...');
    await getBrowser();
    console.log('✅ Puppeteer browser ready.');
  }
}

/**
 * Genera un PDF a partir de un HTML.
 * @param {string} html - documento HTML completo
 * @param {object} options - { format, margin, waitForMs }
 * @returns {Buffer} PDF
 */
export async function generarPDF(html, options = {}) {
  const {
    format = 'A4',
    margin = { top: '12mm', right: '12mm', bottom: '16mm', left: '12mm' },
    waitForMs = 250,
  } = options;

  let page = null;

  try {
    const browser = await getBrowser();
    page = await browser.newPage();

    // 🔑 Evitar que Puppeteer reviente a los 30s
    page.setDefaultNavigationTimeout(0);
    page.setDefaultTimeout(0);

    // ⬇️ Antes usabas: waitUntil: 'networkidle0' (muy agresivo)
    try {
      await page.setContent(html, {
        waitUntil: 'domcontentloaded', // solo esperamos a que cargue el DOM
        timeout: 15000,                // 15s de margen (puedes subir/bajar)
      });
    } catch (err) {
      const msg = String(err?.message || '');
      if (msg.includes('Timeout')) {
        console.warn('[PDF] Timeout en setContent, continúo igual.');
        // seguimos, quizá la página se cargó lo suficiente para el PDF
      } else {
        throw err;
      }
    }

    await page.emulateMediaType('screen');

    if (waitForMs > 0) {
      await delay(waitForMs);
      await page.evaluate(
        () =>
          new Promise((resolve) => {
            requestAnimationFrame(() =>
              requestAnimationFrame(resolve)
            );
          })
      );
    }

    const pdf = await page.pdf({
      format,
      margin,
      printBackground: true,
      preferCSSPageSize: true,
    });

    return pdf;
  } finally {
    if (page) {
      await page.close();
    }
    // Do NOT close the browser here, keep it alive for reuse
  }
}

// Ensure browser closes when process exits
process.on('exit', async () => {
  if (browserInstance) {
    await browserInstance.close();
  }
});
