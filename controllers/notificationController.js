const Notification = require("../models/Notification");

// @desc    Récupérer les notifications de l'utilisateur
// @route   GET /api/notifications
// @access  Private
const getNotifications = async (req, res) => {
  try {
    const { limit = 20, page = 1, unreadOnly } = req.query;
    const skip = (page - 1) * limit;

    let query = { utilisateur: req.user.id };

    if (unreadOnly === "true") {
      query.estVu = false;
    }

    const notifications = await Notification.find(query)
      .sort({ createdAt: -1 })
      .limit(parseInt(limit))
      .skip(skip);

    const total = await Notification.countDocuments(query);
    const unreadCount = await Notification.countDocuments({
      utilisateur: req.user.id,
      estVu: false,
    });

    res.json({
      success: true,
      data: notifications,
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total,
        pages: Math.ceil(total / limit),
      },
      unreadCount,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Erreur lors de la récupération des notifications",
    });
  }
};

// @desc    Marquer une notification comme lue
// @route   PUT /api/notifications/:id/mark-read
// @access  Private
const markNotificationAsRead = async (req, res) => {
  try {
    const notification = await Notification.findOne({
      _id: req.params.id,
      utilisateur: req.user.id,
    });

    if (!notification) {
      return res.status(404).json({
        success: false,
        message: "Notification non trouvée",
      });
    }

    notification.estVu = true;
    notification.dateVu = new Date();
    await notification.save();

    res.json({
      success: true,
      data: notification,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Erreur lors de la mise à jour de la notification",
    });
  }
};

// @desc    Marquer toutes les notifications comme lues
// @route   PUT /api/notifications/mark-all-read
// @access  Private
const markAllNotificationsAsRead = async (req, res) => {
  try {
    await Notification.updateMany(
      { utilisateur: req.user.id, estVu: false },
      {
        estVu: true,
        dateVu: new Date(),
      }
    );

    res.json({
      success: true,
      message: "Toutes les notifications ont été marquées comme lues",
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Erreur lors de la mise à jour des notifications",
    });
  }
};

module.exports = {
  getNotifications,
  markNotificationAsRead,
  markAllNotificationsAsRead,
};
