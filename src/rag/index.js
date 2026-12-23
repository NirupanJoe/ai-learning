import "dotenv/config";

import { askQuestion } from "./rag.js";

const question = "How many causal and sick leave for government employees get?";

const result = await askQuestion(question);

console.log("Question:", question);

console.log("Answer:", result.answer);

console.log("Sources:", result.sources);