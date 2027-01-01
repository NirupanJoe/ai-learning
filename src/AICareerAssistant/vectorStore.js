import { documents } from "./documents.js";
import { RecursiveCharacterTextSplitter } from "@langchain/textsplitters";
import { MemoryVectorStore } from "@langchain/classic/vectorstores/memory";
import { GoogleGenerativeAIEmbeddings } from "@langchain/google-genai";
import config from "../config/index.js";

const embeddings = new GoogleGenerativeAIEmbeddings({
	apiKey: config.llmApiKey,
	model: 'gemini-embedding-001'
});

const splitter = new RecursiveCharacterTextSplitter({
	chunkSize: 500,
	chunkOverlap: 50,
});

const chunks = await splitter.splitDocuments(documents);

export const vectorStore = await MemoryVectorStore.fromDocuments(chunks, embeddings);

export const retriever = vectorStore.asRetriever();

export const retrieveContext = (message) => retriever.invoke(message);

console.log("Documents successfully indexed!");
console.log("Total chunks:", chunks.length);