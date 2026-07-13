const NotificationModel = require("../model/notificationModel");

const notificationController = {
  // GET ALL NOTIFICATIONS
  async getNotifications(req, res) {
    try {
      const userId = req.user.id;

      const notifications =
        await NotificationModel.getNotifications(userId);

      const unreadCount =
        await NotificationModel.getUnreadCount(userId);

      return res.status(200).json({
        success: true,
        data: notifications,
        unreadCount,
      });
    } catch (error) {
      console.error("Get notifications error:", error);

      return res.status(500).json({
        success: false,
        message: "Failed to fetch notifications",
      });
    }
  },

  // MARK AS READ
  async markAsRead(req, res) {
    try {
      const userId = req.user.id;
      const notificationId = req.params.id;

      const updated = await NotificationModel.markAsRead(
        notificationId,
        userId
      );

      if (!updated) {
        return res.status(404).json({
          success: false,
          message: "Notification not found",
        });
      }

      return res.status(200).json({
        success: true,
        message: "Notification marked as read",
      });
    } catch (error) {
      console.error("Mark as read error:", error);

      return res.status(500).json({
        success: false,
        message: "Failed to update notification",
      });
    }
  },

  // GET OWNER NOTIFICATIONS
  async getOwnerNotifications(req, res) {
    try {
      const ownerId = req.user.id;

      const notifications = await NotificationModel.getOwnerNotifications(ownerId);
      const unreadCount = await NotificationModel.getOwnerUnreadCount(ownerId);

      return res.status(200).json({
        success: true,
        data: notifications,
        unreadCount,
      });
    } catch (error) {
      console.error("Get owner notifications error:", error);

      return res.status(500).json({
        success: false,
        message: "Failed to fetch notifications",
      });
    }
  },

  // MARK OWNER NOTIFICATION AS READ
  async markOwnerNotificationAsRead(req, res) {
    try {
      const ownerId = req.user.id;
      const notificationId = req.params.id;

      const updated = await NotificationModel.markOwnerNotificationAsRead(
        notificationId,
        ownerId
      );

      if (!updated) {
        return res.status(404).json({
          success: false,
          message: "Notification not found",
        });
      }

      return res.status(200).json({
        success: true,
        message: "Notification marked as read",
      });
    } catch (error) {
      console.error("Mark owner notification as read error:", error);

      return res.status(500).json({
        success: false,
        message: "Failed to update notification",
      });
    }
  },
};

module.exports = notificationController;