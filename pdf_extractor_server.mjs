import http from 'http';
import Busboy from 'busboy';
import { execSync } from 'child_process';
import { writeFileSync, unlinkSync } from 'fs';
import { tmpdir } from 'os';
import { join } from 'path';

const server = http.createServer((req, res) => {
  if (req.method !== 'POST' || !req.url.startsWith('/extract_pdf_text')) {
    res.writeHead(404, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify({ error: 'Not found' }));
    return;
  }

  console.log(`[${new Date().toISOString()}] Request received`);

  let responded = false;
  const sendResponse = (status, body) => {
    if (responded) return;
    responded = true;
    const json = JSON.stringify(body);
    res.writeHead(status, { 'Content-Type': 'application/json', 'Content-Length': Buffer.byteLength(json) });
    res.end(json);
    req.destroy();
  };

  try {
    const busboy = Busboy({ headers: req.headers });

    busboy.on('file', (fieldname, fileStream, info) => {
      console.log(`[${new Date().toISOString()}] File: "${fieldname}", name: "${info.filename}", mime: "${info.mimeType}"`);
      const chunks = [];

      fileStream.on('data', (chunk) => chunks.push(chunk));
      fileStream.on('end', () => {
        let buffer = Buffer.concat(chunks);
        console.log(`[${new Date().toISOString()}] "${fieldname}": ${buffer.length} bytes`);

        // n8n bug: sends _valuesToMeasure instead of file field
        // The data may contain multipart headers prepended to the actual PDF
        // Find the PDF start (%PDF-) and extract from there
        const pdfMarker = buffer.indexOf('%PDF-');
        if (pdfMarker > 0) {
          console.log(`[${new Date().toISOString()}] PDF marker found at offset ${pdfMarker}, stripping ${pdfMarker} header bytes`);
          buffer = buffer.subarray(pdfMarker);
        } else if (pdfMarker === -1) {
          console.log(`[${new Date().toISOString()}] WARNING: No %PDF- marker found in data`);
        }

        if (!responded) {
          extractAndRespond(buffer);
        }
      });
    });

    busboy.on('field', (fieldname, value) => {
      console.log(`[${new Date().toISOString()}] Field: "${fieldname}" = "${value.substring(0, 50)}"`);
    });

    busboy.on('finish', () => {
      console.log(`[${new Date().toISOString()}] Busboy finish`);
    });

    busboy.on('error', (err) => {
      console.error(`[${new Date().toISOString()}] Busboy error:`, err.message);
      sendResponse(500, { error: err.message });
    });

    function extractAndRespond(buffer) {
      const tmpPath = join(tmpdir(), `pdf_extract_${Date.now()}.pdf`);
      try {
        writeFileSync(tmpPath, buffer);
        const result = execSync(
          `python3 -c "
from PyPDF2 import PdfReader
import json
r = PdfReader('${tmpPath}')
text = ''
for p in r.pages:
    text += (p.extract_text() or '')
print(json.dumps({'text': text}))
"`,
          { timeout: 30000, maxBuffer: 10 * 1024 * 1024 }
        );
        const parsed = JSON.parse(result.toString().trim());
        console.log(`[${new Date().toISOString()}] Extracted ${parsed.text.length} chars`);
        sendResponse(200, parsed);
      } catch (e) {
        console.error(`[${new Date().toISOString()}] Error:`, e.message.substring(0, 300));
        sendResponse(500, { error: 'PDF extraction failed' });
      } finally {
        try { unlinkSync(tmpPath); } catch {}
      }
    }

    req.pipe(busboy);
  } catch (e) {
    sendResponse(500, { error: e.message });
  }

  setTimeout(() => {
    if (!responded) {
      sendResponse(408, { error: 'Request timeout' });
    }
  }, 30000);
});

server.listen(5001, '0.0.0.0', () => {
  console.log('PDF extractor server running on port 5001');
});
