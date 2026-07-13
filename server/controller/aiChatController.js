const AiChatModel = require("../model/aiChatModel");
const AuthModel = require("../model/authModel");
const { getNutritionistReply } = require("../config/aiClient");

const FREE_QUESTION_LIMIT = 3;
const SUBSCRIPTION_PRICE_FCFA = 5000;

function buildProfileContext(profile) {
  if (!profile) return "";

  const lines = [
    "User profile context (if missing, ask clarifying questions before recommendations):",
    `- Location: ${[profile.location_city, profile.location_region, profile.location_country].filter(Boolean).join(", ") || "unknown"}`,
    `- Age: ${profile.age || "unknown"}`,
    `- Gender: ${profile.gender || "unknown"}`,
    `- Height (cm): ${profile.height_cm || "unknown"}`,
    `- Weight (kg): ${profile.weight_kg || "unknown"}`,
    `- Activity level: ${profile.activity_level || "unknown"}`,
    `- Diet type: ${profile.diet_type || "unknown"}`,
    `- Allergies: ${profile.allergies || "none provided"}`,
    `- Intolerances: ${profile.intolerances || "none provided"}`,
    `- Medical conditions: ${profile.medical_conditions || "none provided"}`,
    `- Deficiencies: ${profile.deficiencies || "none provided"}`,
    `- Goal: ${profile.nutrition_goal || "unknown"}`,
    `- Budget: ${profile.budget_level || "unknown"}`,
    `- Food preferences: ${profile.food_preferences || "none provided"}`,
    `- Foods refused: ${profile.disliked_foods || "none provided"}`,
  ];

  return lines.join("\n");
}

const PAYWALL_MESSAGE = {
  en: (limit, price) =>
    `You've used your ${limit} free questions. Subscribe for ${price} FCFA to keep chatting with the AI Assistant.`,
  fr: (limit, price) =>
    `Vous avez utilisé vos ${limit} questions gratuites. Abonnez-vous pour ${price} FCFA pour continuer à discuter avec l'Assistant IA.`,
};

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
      const { message, lang } = req.body;
      const profile = await AuthModel.getProfile(userId);
      const preferredLang = profile?.preferred_language;
      const normalizedLang = lang || preferredLang;
      const safeLang = normalizedLang === "fr" ? "fr" : normalizedLang === "es" ? "es" : "en";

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
            message: PAYWALL_MESSAGE[safeLang](FREE_QUESTION_LIMIT, SUBSCRIPTION_PRICE_FCFA),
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
        aiReply = await getNutritionistReply(history, safeLang, buildProfileContext(profile));
      } catch (aiError) {
        console.error("AI reply error:", aiError?.response?.data || aiError.message || aiError);
        aiReply =
          safeLang === "fr"
            ? "Désolé, je rencontre un problème pour répondre en ce moment - veuillez réessayer dans un instant."
            : safeLang === "es"
              ? "Lo siento, tengo un problema para responder ahora mismo. Intenta de nuevo en un momento."
            : "Sorry, I'm having trouble answering right now - please try again in a moment.";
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
