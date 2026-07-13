const RecipeRequestModel = require("../model/recipeRequestModel");
const RecipeModel = require("../model/recipeModel");
const NotificationModel = require("../model/notificationModel");
const { sendMail } = require("../config/mailer");
const { extractYouTubeId } = require("../utils/youtube");

const recipeRequestController = {
  // USER: Create request
  async createRequest(req, res) {
    try {
      const userId = req.user.id;

      const id = await RecipeRequestModel.createRequest(userId, req.body);

      // Thank the user right away - they shouldn't have to wait for a
      // review decision to hear back that their submission was received.
      await NotificationModel.createNotification(
        userId,
        `Thanks for submitting "${req.body.name}"! Our team will review it shortly.`,
        "recipe_request"
      );

      if (req.user.email) {
        await sendMail({
          to: req.user.email,
          subject: "Thanks for sharing your recipe! 🍲",
          html: `
            <p>Hi ${req.user.username || "there"},</p>
            <p>Thank you for taking the time to submit <strong>"${req.body.name}"</strong> to our community.
            We really appreciate you participating and sharing your cooking with everyone!</p>
            <p>Our team will review it shortly, and we'll let you know as soon as a decision is made.</p>
          `,
        });
      }

      return res.status(201).json({
        success: true,
        message: "Recipe request submitted successfully",
        requestId: id,
      });
    } catch (error) {
      console.error("Create request error:", error);
      return res.status(500).json({
        success: false,
        message: "Failed to submit recipe request",
      });
    }
  },

  // USER: Get own requests
  async getUserRequests(req, res) {
    try {
      const userId = req.user.id;

      const requests = await RecipeRequestModel.getUserRequests(userId);

      return res.status(200).json({
        success: true,
        data: requests,
      });
    } catch (error) {
      console.error("Get user requests error:", error);
      return res.status(500).json({
        success: false,
        message: "Failed to fetch requests",
      });
    }
  },

  // ADMIN: Edit a submission (fix a typo, tighten instructions, add/replace
  // the YouTube link, swap a broken image, etc). Intentionally allowed at
  // any status, not just "pending" - e.g. fixing something after approval
  // still updates the request record for the audit trail, though it won't
  // retroactively change the already-published recipe.
  async updateRequest(req, res) {
    try {
      const id = req.params.id;

      const request = await RecipeRequestModel.getRequestById(id);
      if (!request) {
        return res.status(404).json({ success: false, message: "Request not found" });
      }

      const updated = await RecipeRequestModel.updateRequest(id, req.body);
      if (!updated) {
        return res.status(400).json({ success: false, message: "Nothing to update" });
      }

      const fresh = await RecipeRequestModel.getRequestById(id);
      return res.status(200).json({
        success: true,
        message: "Recipe request updated",
        data: fresh,
      });
    } catch (error) {
      console.error("Update request error:", error);
      return res.status(500).json({
        success: false,
        message: "Failed to update request",
      });
    }
  },

  // ADMIN: Get all requests (includes submitter username/email)
  async getAllRequests(req, res) {
    try {
      const requests = await RecipeRequestModel.getAllRequests();

      return res.status(200).json({
        success: true,
        data: requests,
      });
    } catch (error) {
      console.error("Get all requests error:", error);
      return res.status(500).json({
        success: false,
        message: "Failed to fetch all requests",
      });
    }
  },

  // ADMIN: Approve request -> publishes the recipe, notifies + emails the submitter
  async approveRequest(req, res) {
    try {
      const id = req.params.id;

      const request = await RecipeRequestModel.getRequestById(id);

      if (!request) {
        return res.status(404).json({ success: false, message: "Request not found" });
      }

      if (request.status !== "pending") {
        return res.status(400).json({
          success: false,
          message: `Request already ${request.status}`,
        });
      }

      // Publish to the real recipes table. The recipes table has no free-text
      // ingredients field, so we keep the submitted ingredients visible by
      // prepending them to the instructions.
      const instructionsWithIngredients = request.ingredients
        ? `Ingredients: ${request.ingredients}\n\n${request.instructions || ""}`
        : request.instructions;

      await RecipeModel.createRecipe({
        name: request.name,
        image: request.image,
        youtube_id: extractYouTubeId(request.youtube_url),
        instructions: instructionsWithIngredients,
        categories: request.category || "meal",
      });

      await RecipeRequestModel.updateStatus(id, "approved");

      // In-app notification
      await NotificationModel.createNotification(
        request.user_id,
        `Your recipe "${request.name}" was approved and is now live!`,
        "recipe_request"
      );

      // Thank-you email
      if (request.email) {
        await sendMail({
          to: request.email,
          subject: "Your recipe was approved! 🎉",
          html: `
            <p>Hi ${request.username || "there"},</p>
            <p>Great news — your recipe <strong>"${request.name}"</strong> has been reviewed and approved.</p>
            <p>It's now live on the app for everyone to discover and cook. Thank you for sharing it with our community!</p>
            <p>Keep the great recipes coming. 🍲</p>
          `,
        });
      }

      return res.status(200).json({
        success: true,
        message: "Recipe approved and published",
      });
    } catch (error) {
      console.error("Approve error:", error);
      return res.status(500).json({
        success: false,
        message: "Failed to approve request",
      });
    }
  },

  // ADMIN: Reject request -> notifies + emails the submitter
  async rejectRequest(req, res) {
    try {
      const id = req.params.id;

      const request = await RecipeRequestModel.getRequestById(id);

      if (!request) {
        return res.status(404).json({ success: false, message: "Request not found" });
      }

      if (request.status !== "pending") {
        return res.status(400).json({
          success: false,
          message: `Request already ${request.status}`,
        });
      }

      await RecipeRequestModel.updateStatus(id, "rejected");

      await NotificationModel.createNotification(
        request.user_id,
        `Your recipe "${request.name}" was not approved this time.`,
        "recipe_request"
      );

      if (request.email) {
        await sendMail({
          to: request.email,
          subject: "An update on your recipe submission",
          html: `
            <p>Hi ${request.username || "there"},</p>
            <p>Thank you for submitting <strong>"${request.name}"</strong>. After review, we weren't able to approve it this time.</p>
            <p>Feel free to revise and submit another recipe — we'd love to see it!</p>
          `,
        });
      }

      return res.status(200).json({
        success: true,
        message: "Recipe rejected",
      });
    } catch (error) {
      console.error("Reject error:", error);
      return res.status(500).json({
        success: false,
        message: "Failed to reject request",
      });
    }
  },
};

module.exports = recipeRequestController;
