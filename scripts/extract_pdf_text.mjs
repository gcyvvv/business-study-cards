// Extract text from a PDF, page by page, so slides can be cited by number.
// Usage: node extract_pdf_text.mjs <input.pdf> <output.txt>
import { readFileSync, writeFileSync } from "node:fs";
import { extractText, getDocumentProxy } from "unpdf";

const [pdfPath, outPath] = process.argv.slice(2);
if (!pdfPath || !outPath) {
  console.error("Usage: node extract_pdf_text.mjs <input.pdf> <output.txt>");
  process.exit(1);
}
const doc = await getDocumentProxy(new Uint8Array(readFileSync(pdfPath)));
const { totalPages, text } = await extractText(doc, { mergePages: false });
let out = `TOTAL PAGES: ${totalPages}\n`;
let chars = 0;
text.forEach((t, i) => {
  chars += t.trim().length;
  out += `\n=== Slide ${i + 1} ===\n${t.trim() || "(no text on this page — may be an image)"}\n`;
});
writeFileSync(outPath, out, "utf8");
console.log(`pages=${totalPages} chars=${chars}${chars < 300 ? " WARNING: little text found, PDF may be scanned images" : ""}`);
