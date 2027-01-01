import { Router } from "express";
import { sendMessage, deleteChat } from "../controllers/chartController.js";

const chatRouter = Router();

chatRouter.post('/message', sendMessage)
chatRouter.delete('/conversation/:id', deleteChat)

export default chatRouter;