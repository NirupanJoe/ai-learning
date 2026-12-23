import { initChatModel } from "langchain";
import config from "./config/index.js";

const model = await initChatModel(config.llmModel, {
    modelProvider: config.llmModelProvider,
    apiKey: config.llmApiKey,
});

export default model;