const DashboardModel = require("../model/dashboardModel");

const dashboardController = {
  async getDashboardStats(req, res) {
    try {
      if (!req.user || !req.user.id) {
        return res.status(401).json({
          success: false,
          message: "Unauthorized: user not authenticated",
        });
      }

      const userId = req.user.id;
      const stats = await DashboardModel.getDashboardStats(userId);

      return res.status(200).json({
        success: true,
        data: stats,
      });
    } catch (error) {
      console.error("Dashboard stats error:", error);

      return res.status(500).json({
        success: false,
        message: "Failed to fetch dashboard stats",
      });
    }
  },
};

module.exports = dashboardController;