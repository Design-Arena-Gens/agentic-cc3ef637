import { PDFDocument, rgb, StandardFonts } from 'pdf-lib';

export async function generateLegalPack(reportData: {
  id: string;
  category: string;
  redactedDescription: string;
  timestamp: string;
  blockchainTxHash?: string;
  blockchainExplorerUrl?: string;
}): Promise<Uint8Array> {
  const pdfDoc = await PDFDocument.create();
  let page = pdfDoc.addPage([612, 792]); // Letter size
  const font = await pdfDoc.embedFont(StandardFonts.Helvetica);
  const boldFont = await pdfDoc.embedFont(StandardFonts.HelveticaBold);

  const { width, height } = page.getSize();
  const fontSize = 11;
  const titleSize = 18;
  const margin = 50;
  let yPosition = height - margin;

  // Title
  page.drawText('SafeSpeak Legal Evidence Pack', {
    x: margin,
    y: yPosition,
    size: titleSize,
    font: boldFont,
    color: rgb(0.2, 0.2, 0.2),
  });

  yPosition -= 40;

  // Report Details
  const addSection = (label: string, value: string) => {
    if (yPosition < margin + 60) {
      page = pdfDoc.addPage([612, 792]);
      yPosition = height - margin;
    }

    page.drawText(label, {
      x: margin,
      y: yPosition,
      size: fontSize,
      font: boldFont,
      color: rgb(0, 0, 0),
    });
    yPosition -= 15;

    const lines = wrapText(value, width - margin * 2, fontSize, font);
    for (const line of lines) {
      page.drawText(line, {
        x: margin,
        y: yPosition,
        size: fontSize,
        font,
        color: rgb(0.3, 0.3, 0.3),
      });
      yPosition -= 15;
    }
    yPosition -= 10;
  };

  addSection('Report ID:', reportData.id);
  addSection('Category:', reportData.category);
  addSection('Timestamp:', reportData.timestamp);
  addSection('Description:', reportData.redactedDescription);

  if (reportData.blockchainTxHash) {
    addSection('Blockchain Anchor:', reportData.blockchainTxHash);
    if (reportData.blockchainExplorerUrl) {
      addSection('Verification Link:', reportData.blockchainExplorerUrl);
    }
  }

  yPosition -= 20;
  page.drawText(
    'This document contains encrypted evidence submitted through SafeSpeak.',
    {
      x: margin,
      y: yPosition,
      size: 9,
      font,
      color: rgb(0.5, 0.5, 0.5),
    }
  );

  yPosition -= 15;
  page.drawText(
    'Evidence has been cryptographically secured and anchored to blockchain.',
    {
      x: margin,
      y: yPosition,
      size: 9,
      font,
      color: rgb(0.5, 0.5, 0.5),
    }
  );

  const pdfBytes = await pdfDoc.save();
  return pdfBytes;
}

function wrapText(text: string, maxWidth: number, fontSize: number, font: any): string[] {
  const words = text.split(' ');
  const lines: string[] = [];
  let currentLine = '';

  for (const word of words) {
    const testLine = currentLine + (currentLine ? ' ' : '') + word;
    const testWidth = font.widthOfTextAtSize(testLine, fontSize);

    if (testWidth > maxWidth && currentLine) {
      lines.push(currentLine);
      currentLine = word;
    } else {
      currentLine = testLine;
    }
  }

  if (currentLine) {
    lines.push(currentLine);
  }

  return lines;
}
