import { vectorStore } from "./indexDocument.js";
import { initChatModel } from "langchain";
import config from "../config/index.js";

const model = await initChatModel(config.llmModel, {
    modelProvider: config.llmModelProvider,
    apiKey: config.llmApiKey,
});

const retriever = vectorStore.asRetriever();

export const askQuestion = async (questions) => {
	const retrievedDocs = await retriever.invoke(questions);
	const context = retrievedDocs
		.map((doc) => doc.pageContent)
		.join('\n\n')
	
	const response = await model.invoke([
		{
			role: 'system',
			content: `
				Answer the question using only the provided context.

				If the answer is not available in the context,
				say "I don't have enough information."

				Context:
				${context}
			`
		},
		{
			role: 'human',
			content: questions
		}
	]);


	return {
		answer: response?.content || 'Test Response',
		sources: retrievedDocs.map((doc) => doc.metadata.source)
	}
}