const AiChatModel = require("../model/aiChatModel");
const AuthModel = require("../model/authModel");
const { getNutritionistReply } = require("../config/aiClient");

const FREE_QUESTION_LIMIT = 3;
const SUBSCRIPTION_PRICE_FCFA = 5000;

const aiChatController = {
  // GET CHAT HISTORY
  async getMessages(req, res) {
    try {
      const userId = req.user.id;
      const messages = await AiChatModel.getMessages(userId);

      return res.status(200).json({
        success: true,
        data: messages,
      });
    } catch (error) {
      console.error("Get chat error:", error);
      return res.status(500).json({
        success: false,
        message: "Failed to fetch chat history",
      });
    }
  },

  // SEND MESSAGE - enforces the free-question limit
  async sendMessage(req, res) {
    try {
      const userId = req.user.id;
      const { message } = req.body;

      if (!message) {
        return res.status(400).json({
          success: false,
          message: "Message is required",
        });
      }

      const isSubscribed = await AuthModel.isAiSubscribed(userId);

      if (!isSubscribed) {
        const askedSoFar = await AuthModel.getAiFreeQuestionsUsed(userId);

        if (askedSoFar >= FREE_QUESTION_LIMIT) {
          return res.status(402).json({
            success: false,
            paywall: true,
            message: `You've used your ${FREE_QUESTION_LIMIT} free questions. Subscribe for ${SUBSCRIPTION_PRICE_FCFA} FCFA to keep chatting with the AI Assistant.`,
            price: SUBSCRIPTION_PRICE_FCFA,
          });
        }
      }

      const userMsgId = await AiChatModel.saveMessage(userId, message, "user");
      if (!isSubscribed) {
        await AuthModel.incrementAiFreeQuestionsUsed(userId);
      }

      let aiReply;
      try {
        const history = await AiChatModel.getMessages(userId);
        aiReply = await getNutritionistReply(history);
      } catch (aiError) {
        console.error("AI reply error:", aiError?.response?.data || aiError.message || aiError);
        aiReply = "Sorry, I'm having trouble answering right now - please try again in a moment.";
      }

      const aiMsgId = await AiChatModel.saveMessage(userId, aiReply, "ai");

      return res.status(201).json({
        success: true,
        data: { userMessageId: userMsgId, aiMessageId: aiMsgId, aiReply },
      });
    } catch (error) {
      console.error("Send message error:", error);
      return res.status(500).json({
        success: false,
        message: "Failed to send message",
      });
    }
  },

  // DELETE MESSAGE
  async deleteMessage(req, res) {
    try {
      const userId = req.user.id;
      const messageId = req.params.id;

      const deleted = await AiChatModel.deleteMessage(userId, messageId);

      if (!deleted) {
        return res.status(404).json({ success: false, message: "Message not found" });
      }

      return res.status(200).json({ success: true, message: "Message deleted" });
    } catch (error) {
      console.error("Delete message error:", error);
      return res.status(500).json({ success: false, message: "Failed to delete message" });
    }
  },

  // CLEAR CHAT
  async clearChat(req, res) {
    try {
      const userId = req.user.id;
      await AiChatModel.clearChat(userId);

      return res.status(200).json({ success: true, message: "Chat cleared successfully" });
    } catch (error) {
      console.error("Clear chat error:", error);
      return res.status(500).json({ success: false, message: "Failed to clear chat" });
    }
  },
};

module.exports = aiChatController;
