import { vectorStore } from "./vectoreStore.js";
import model from "../model.js";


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