import { Document } from "@langchain/core/documents";
import path from "node:path";
import { fileURLToPath } from "node:url";

import { PDFLoader } from
  "@langchain/community/document_loaders/fs/pdf";

// const __filename = fileURLToPath(import.meta.url);
// const __dirname = path.dirname(__filename);

const pdfPath = path.resolve(
  "src/rag/doc/leavePolicy.pdf"
);

const loader = new PDFLoader(pdfPath);
export const documents = await loader.load();

// export const documents = [
// 	new Document({
// 		pageContent: "Employees receive 20 days of annual leave every year.",
// 		metadata: { source: '../doc/leavePolicy.txt' }
// 	})
// ];