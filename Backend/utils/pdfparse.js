import fs from "fs/promises";
import * as pdfjsLib from "pdfjs-dist/legacy/build/pdf.mjs";

/**
 * Extract text from a PDF file
 * @param {string} filePath
 * @returns {Promise<string>}
 */
export const extractTextFromPDF = async (filePath) => {
  try {
    console.log(`📄 Reading PDF: ${filePath}`);

    const dataBuffer = await fs.readFile(filePath);
    console.log(`📦 Buffer size: ${dataBuffer.length} bytes`);

    const uint8Array = new Uint8Array(dataBuffer);

    const loadingTask = pdfjsLib.getDocument({ data: uint8Array });
    const pdf = await loadingTask.promise;

    console.log(`📄 Total pages: ${pdf.numPages}`);

    let fullText = "";

    for (let i = 1; i <= pdf.numPages; i++) {
      const page = await pdf.getPage(i);
      const textContent = await page.getTextContent();
      const pageText = textContent.items
        .map((item) => item.str)
        .join(" ");
      fullText += pageText + "\n";
    }

    console.log(`📝 Extracted ${fullText.length} characters`);

    if (!fullText || fullText.trim() === "") {
      throw new Error("PDF has no text layer — may be a scanned image PDF");
    }

    return fullText;

  } catch (error) {
    console.error(`❌ PDF extraction failed:`, error.message);
    throw new Error(`Failed to extract text: ${error.message}`);
  }
};

