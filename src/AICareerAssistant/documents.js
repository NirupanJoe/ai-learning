import fs from "node:fs/promises";
import { TextLoader } from "@langchain/classic/document_loaders/fs/text";
import path from "node:path";

const resolvedPath = path.resolve("src/AICareerAssistant/documents");
const files = await fs.readdir(resolvedPath);

const markdownFiles = files.filter(file => file.endsWith(".md"));

const loadDocuments = async () =>
  markdownFiles.reduce(async (acc, file) => {
  const filePath = path.join(resolvedPath, file);
  const loader = new TextLoader(filePath);
  const loadedDocs = await loader.load();

  return acc.concat(loadedDocs);
  }, [])

export const documents = await loadDocuments()
