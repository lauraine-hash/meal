const OwnerRequest = require("../model/ownerRequestmodel");
const AuthModel = require("../model/authModel");
const NotificationModel = require("../model/notificationModel");
const { sendMail } = require("../config/mailer");

// Loose Cameroon-style phone validation: digits, spaces, +, between 8-15 digits total
const PHONE_REGEX = /^[+\d][\d\s]{7,14}$/;

exports.requestOwner = async (req, res) => {
  try {
    const restaurant_name = (req.body.restaurant_name || "").trim();
    const phone = (req.body.phone || "").trim();
    const description = (req.body.description || "").trim();

    // ---- Validation ----
    if (!restaurant_name || !phone) {
      return res.status(400).json({
        message: "Restaurant name and phone are required",
      });
    }

    if (restaurant_name.length < 2 || restaurant_name.length > 150) {
      return res.status(400).json({
        message: "Restaurant name must be between 2 and 150 characters",
      });
    }

    if (!PHONE_REGEX.test(phone)) {
      return res.status(400).json({
        message: "Please enter a valid phone number",
      });
    }

    if (description.length > 1000) {
      return res.status(400).json({
        message: "Description must be under 1000 characters",
      });
    }

    // Only a client can request to become an owner - already-owners/admins
    // submitting again doesn't make sense
    if (req.user.role !== "client") {
      return res.status(403).json({
        message: "Only client accounts can request to become a restaurant owner",
      });
    }

    // Block duplicate spam while a previous request is still pending
    const alreadyPending = await OwnerRequest.hasPendingRequest(req.user.id);
    if (alreadyPending) {
      return res.status(409).json({
        message: "You already have a pending owner request. Please wait for it to be reviewed.",
      });
    }

    const result = await OwnerRequest.createRequest(
      req.user.id,
      restaurant_name,
      phone,
      description
    );

    // Notify every admin in-app + by email so they can review and
    // reach out to discuss before approving
    const requester = await AuthModel.getProfile(req.user.id);
    const requesterName = requester?.username || requester?.email || "A user";

    const allUsers = await AuthModel.getAllUsers();
    const admins = allUsers.filter((u) => u.role === "admin");

    for (const admin of admins) {
      await NotificationModel.createNotification(
        admin.id,
        `${requesterName} requested to become a restaurant owner ("${restaurant_name}"). Review it in your dashboard.`,
        "owner_request"
      );

      if (admin.email) {
        await sendMail({
          to: admin.email,
          subject: "New restaurant owner request",
          html: `
            <p>A new request to become a restaurant owner was just submitted.</p>
            <p><strong>Restaurant:</strong> ${restaurant_name}</p>
            <p><strong>Phone:</strong> ${phone}</p>
            <p><strong>Description:</strong> ${description || "—"}</p>
            <p>Review it (and reach out to discuss if needed) from your Admin Dashboard before approving or rejecting.</p>
          `,
        });
      }
    }

    return res.status(201).json({
      success: true,
      message: "Owner request submitted",
      requestId: result.insertId,
    });
  } catch (error) {
    console.error("Request owner error:", error);
    return res.status(500).json({
      success: false,
      message: "Something went wrong submitting your request. Please try again.",
    });
  }
};
