import "dotenv/config";

import { askQuestion } from "./rag.js";
import express from 'express';
import chatRouter from "./routes/chatRoute.js";

// const question = "How many causal and sick leave for employees get?";

// const result = await askQuestion(question);

// console.log("Question:", question);
// console.log("Answer:", result.answer);
// console.log("Sources:", result.sources);

const port = 3005;
const app = express();

app.use(express.json())

app.use('/api/chat', chatRouter)

app.listen(port, () => {
	console.log(`My Ai career assistant port is connected to ${port}`)
})
