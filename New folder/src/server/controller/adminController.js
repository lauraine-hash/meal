const AuthModel = require("../model/authModel");
const OwnerRequest = require("../model/ownerRequestmodel");
const NotificationModel = require("../model/notificationModel");
const { sendMail } = require("../config/mailer");

const adminController = {
  // GET /api/admin/users
  async getUsers(req, res) {
    try {
      const users = await AuthModel.getAllUsers();
      return res.status(200).json({ success: true, data: users });
    } catch (error) {
      console.error("Admin getUsers error:", error);
      return res.status(500).json({
        success: false,
        message: "Failed to fetch users",
      });
    }
  },

  // GET /api/admin/owner-requests?status=pending
  async getOwnerRequests(req, res) {
    try {
      const { status } = req.query;
      const requests = await OwnerRequest.getAllRequests(status);
      return res.status(200).json({ success: true, data: requests });
    } catch (error) {
      console.error("Admin getOwnerRequests error:", error);
      return res.status(500).json({
        success: false,
        message: "Failed to fetch owner requests",
      });
    }
  },

  // POST /api/admin/owner-requests/:id/approve
  async approveOwnerRequest(req, res) {
    try {
      const { id } = req.params;
      const reason = (req.body.reason || "").trim();

      if (!reason) {
        return res.status(400).json({
          success: false,
          message: "Please provide a reason for approving this request",
        });
      }

      const request = await OwnerRequest.getRequestById(id);

      if (!request) {
        return res.status(404).json({
          success: false,
          message: "Owner request not found",
        });
      }

      if (request.status !== "pending") {
        return res.status(400).json({
          success: false,
          message: `Request already ${request.status}`,
        });
      }

      // Promote the requesting user to "owner" and mark the request approved
      await AuthModel.updateUserRole(request.user_id, "owner");
      await OwnerRequest.updateStatus(id, "approved", reason);

      await NotificationModel.createNotification(
        request.user_id,
        `Your request to register "${request.restaurant_name}" was approved: ${reason}`,
        "owner_request"
      );

      if (request.email) {
        await sendMail({
          to: request.email,
          subject: "Your restaurant owner request was approved! 🎉",
          html: `
            <p>Hi ${request.username || "there"},</p>
            <p>Good news — your request to register <strong>${request.restaurant_name}</strong> as a restaurant on our app has been approved.</p>
            <p><strong>Note from the admin:</strong> ${reason}</p>
            <p>Log back in and head to your new Owner Dashboard to set up your restaurant, add menu items, and start receiving orders.</p>
          `,
        });
      }

      return res.status(200).json({
        success: true,
        message: "Owner request approved. User promoted to owner.",
      });
    } catch (error) {
      console.error("Admin approveOwnerRequest error:", error);
      return res.status(500).json({
        success: false,
        message: "Failed to approve owner request",
      });
    }
  },

  // POST /api/admin/owner-requests/:id/reject
  async rejectOwnerRequest(req, res) {
    try {
      const { id } = req.params;
      const reason = (req.body.reason || "").trim();

      if (!reason) {
        return res.status(400).json({
          success: false,
          message: "Please provide a reason for rejecting this request",
        });
      }

      const request = await OwnerRequest.getRequestById(id);

      if (!request) {
        return res.status(404).json({
          success: false,
          message: "Owner request not found",
        });
      }

      if (request.status !== "pending") {
        return res.status(400).json({
          success: false,
          message: `Request already ${request.status}`,
        });
      }

      await OwnerRequest.updateStatus(id, "rejected", reason);

      await NotificationModel.createNotification(
        request.user_id,
        `Your request to register "${request.restaurant_name}" was not approved: ${reason}`,
        "owner_request"
      );

      if (request.email) {
        await sendMail({
          to: request.email,
          subject: "An update on your restaurant owner request",
          html: `
            <p>Hi ${request.username || "there"},</p>
            <p>Thank you for your interest in registering <strong>${request.restaurant_name}</strong> as a restaurant on our app.</p>
            <p>After review, we weren't able to approve this request.</p>
            <p><strong>Reason:</strong> ${reason}</p>
            <p>You're welcome to address this and submit a new request.</p>
          `,
        });
      }

      return res.status(200).json({
        success: true,
        message: "Owner request rejected.",
      });
    } catch (error) {
      console.error("Admin rejectOwnerRequest error:", error);
      return res.status(500).json({
        success: false,
        message: "Failed to reject owner request",
      });
    }
  },
  // PUT /api/admin/users/:id/status   { status: "active" | "suspended" }
  async updateUserStatus(req, res) {
    try {
      const { id } = req.params;
      const { status } = req.body;

      if (!["active", "suspended"].includes(status)) {
        return res.status(400).json({ success: false, message: "Invalid status" });
      }

      const updated = await AuthModel.updateUserStatus(id, status);

      if (!updated) {
        return res.status(404).json({ success: false, message: "User not found" });
      }

      return res.status(200).json({ success: true, message: "User status updated" });
    } catch (error) {
      console.error("Admin updateUserStatus error:", error);
      return res.status(500).json({
        success: false,
        message: "Failed to update user status",
      });
    }
  },

  // GET /api/admin/overview - quick counts for dashboard summary cards
  async getOverview(req, res) {
    try {
      const users = await AuthModel.getAllUsers();
      const ownerRequests = await OwnerRequest.getAllRequests("pending");
      const campay = require("../config/campay");

      return res.status(200).json({
        success: true,
        data: {
          totalUsers: users.length,
          totalClients: users.filter((u) => u.role === "client").length,
          totalOwners: users.filter((u) => u.role === "owner").length,
          pendingOwnerRequests: ownerRequests.length,
          isCampaySimulated: campay.isSimulated,
        },
      });
    } catch (error) {
      console.error("Admin getOverview error:", error);
      return res.status(500).json({
        success: false,
        message: "Failed to fetch overview",
      });
    }
  },
};

module.exports = adminController;
