import { Document, Packer, Paragraph, TextRun } from 'docx';
import { PDFDocument, StandardFonts } from 'pdf-lib';

function wrapLines(text, maxChars = 90) {
  const words = text.split(/\s+/);
  const lines = [];
  let line = '';
  for (const word of words) {
    const next = line ? `${line} ${word}` : word;
    if (next.length > maxChars) {
      if (line) lines.push(line);
      line = word;
    } else {
      line = next;
    }
  }
  if (line) lines.push(line);
  return lines.length ? lines : [''];
}

export async function textToPdf(text, _title = 'Document') {
  const pdfDoc = await PDFDocument.create();
  const font = await pdfDoc.embedFont(StandardFonts.Helvetica);
  const fontSize = 11;
  const margin = 50;
  const lineHeight = fontSize + 4;
  const lines = text.split('\n').flatMap((block) => (block.trim() ? wrapLines(block) : ['']));

  let page = pdfDoc.addPage();
  let { width, height } = page.getSize();
  let y = height - margin;

  for (const line of lines) {
    if (y < margin + lineHeight) {
      page = pdfDoc.addPage();
      ({ width, height } = page.getSize());
      y = height - margin;
    }
    page.drawText(line.slice(0, 120), {
      x: margin,
      y,
      size: fontSize,
      font,
      maxWidth: width - margin * 2,
    });
    y -= lineHeight;
  }

  return Buffer.from(await pdfDoc.save());
}

export async function textToDocx(text) {
  const paragraphs = text.split('\n').map((line) => {
    if (!line.trim()) {
      return new Paragraph({ children: [new TextRun('')] });
    }
    return new Paragraph({ children: [new TextRun(line)] });
  });

  const doc = new Document({
    sections: [{ properties: {}, children: paragraphs.length ? paragraphs : [new Paragraph('')] }],
  });

  return Packer.toBuffer(doc);
}
