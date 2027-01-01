const conversations = new Map();

export const getOrCreateConversation = (id) => {
	!conversations.has(id)
		&& conversations.set(id, {
			history: [],
			updatedAt: Date.now()
		});
	
	return conversations.get(id);
};

export const updateConversation = (id, message) => {
	const conversation = conversations.get(id);

	conversation.history.push(...message);
	conversation.updatedAt = Date.now();
};

export const deleteConversation = (id) => conversations.delete(id);
