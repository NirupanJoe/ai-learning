import model from "../../model.js";
import { deleteConversation, getOrCreateConversation, updateConversation } from "../conversationStore.js";
import { retrieveContext } from "../vectorStore.js";

export const sendMessage = async (req, res) => {
	try {
		const { conversationId, message } = req.body;

		if (!conversationId || !message?.trim()) {
			return res.status(400).json({
				success: false,
				data: null,
				error: {
					code: "VALIDATION_ERROR",
					message: "Conversation ID and message are required."
				}
			});
		}

		const conversation = getOrCreateConversation(conversationId);
		const history = conversation.history;

		const context = await retrieveContext(message);

		console.log({context})

		const response = await model.invoke([
			{
				role: 'system',
				content: `Answer questions about Nirupan's professional profile.
			Use only the retrieved context.

			Context:
			${context}`
			},
			...history,
			{
				role: 'human',
				content: message
			}
		]);

		updateConversation(conversationId, [
			{ role: "user", content: message },
			{ role: "assistant", content: response.content }
		]);
	
		return res.status(200).json({
			success: true,
			data: {
				conversationId,
				message: {
					role: "assistant",
					content: response.content
				}
			},
			error: null
		});

	} catch (error) {
		console.error(error);

		return res.status(500).json({
			success: false,
			data: null,
			error: {
				code: "CHAT_ERROR",
				message: "Unable to generate response."
			}
		});
	}
};

export const deleteChat = (req, res) => {
  const { conversationId } = req.params;

  const deleted = deleteConversation(conversationId);

  return res.status(200).json({
    success: true,
    data: { deleted },
    error: null
  });
}