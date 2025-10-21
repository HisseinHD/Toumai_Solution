const express = require("express");
const {
  getNotifications,
  markNotificationAsRead,
  markAllNotificationsAsRead,
} = require("../controllers/notificationController");
const { protect } = require("../middleware/authMiddleware");

const router = express.Router();

// Toutes les routes protégées
router.use(protect);

router.get("/", getNotifications);
router.put("/:id/mark-read", markNotificationAsRead);
router.put("/mark-all-read", markAllNotificationsAsRead);

module.exports = router;
