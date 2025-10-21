const Project = require("../models/Project");
const Task = require("../models/Task");
const User = require("../models/User");

// @desc    Récupérer les statistiques du tableau de bord avec pagination
// @route   GET /api/dashboard?page=1
// @access  Private
const getDashboardStats = async (req, res) => {
  try {
    let projectQuery = {};
    let taskQuery = {};

    // Pagination
    const page = parseInt(req.query.page) || 1;
    const limit = 2;
    const skip = (page - 1) * limit;

    // Si l'utilisateur n'est pas admin, filtrer par ses projets
    if (req.user.role !== "admin") {
      const userProjects = await Project.find({
        $or: [{ chefDeProjet: req.user.id }, { membres: req.user.id }],
      }).select("_id");

      const projectIds = userProjects.map((project) => project._id);
      projectQuery = { _id: { $in: projectIds } };
      taskQuery = { projetId: { $in: projectIds } };
    }

    // Statistiques des projets
    const totalProjects = await Project.countDocuments(projectQuery);
    const projectsByStatus = await Project.aggregate([
      { $match: projectQuery },
      { $group: { _id: "$statut", count: { $sum: 1 } } },
    ]);

    // Statistiques des tâches
    const totalTasks = await Task.countDocuments(taskQuery);
    const tasksByStatus = await Task.aggregate([
      { $match: taskQuery },
      { $group: { _id: "$statut", count: { $sum: 1 } } },
    ]);

    const tasksByPriority = await Task.aggregate([
      { $match: taskQuery },
      { $group: { _id: "$priorite", count: { $sum: 1 } } },
    ]);

    // Tâches en retard
    const overdueTasks = await Task.countDocuments({
      ...taskQuery,
      echeance: { $lt: new Date() },
      statut: { $ne: "terminée" },
    });

    // Tâches à venir (7 prochains jours)
    const nextWeek = new Date();
    nextWeek.setDate(nextWeek.getDate() + 7);
    const upcomingTasks = await Task.countDocuments({
      ...taskQuery,
      echeance: { $gte: new Date(), $lte: nextWeek },
      statut: { $ne: "terminée" },
    });

    // Statistiques des utilisateurs
    const activeUsers = await User.countDocuments({ isActive: true });

    // Projets récents avec pagination
    const recentProjects = await Project.find(projectQuery)
      .populate("chefDeProjet", "nom")
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit);

    const totalRecentProjects = await Project.countDocuments(projectQuery);

    // Tâches récentes avec pagination
    const recentTasks = await Task.find(taskQuery)
      .populate("projetId", "titre")
      .populate("assigneA", "nom")
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit);

    const totalRecentTasks = await Task.countDocuments(taskQuery);

    // Calcul productivité
    const completedTasks = await Task.countDocuments({
      ...taskQuery,
      statut: "terminée",
    });
    const productivityRate =
      totalTasks > 0 ? (completedTasks / totalTasks) * 100 : 0;

    res.json({
      success: true,
      data: {
        overview: {
          totalProjects,
          totalTasks,
          activeUsers,
          overdueTasks,
          upcomingTasks,
          productivityRate: Math.round(productivityRate * 100) / 100,
        },
        projects: {
          byStatus: projectsByStatus.reduce((acc, item) => {
            acc[item._id] = item.count;
            return acc;
          }, {}),
          recent: recentProjects,
          pagination: {
            currentPage: page,
            totalPages: Math.ceil(totalRecentProjects / limit),
            totalItems: totalRecentProjects,
          },
        },
        tasks: {
          byStatus: tasksByStatus.reduce((acc, item) => {
            acc[item._id] = item.count;
            return acc;
          }, {}),
          byPriority: tasksByPriority.reduce((acc, item) => {
            acc[item._id] = item.count;
            return acc;
          }, {}),
          recent: recentTasks,
          pagination: {
            currentPage: page,
            totalPages: Math.ceil(totalRecentTasks / limit),
            totalItems: totalRecentTasks,
          },
        },
      },
    });
  } catch (error) {
    console.error("Dashboard error:", error);
    res.status(500).json({
      success: false,
      message:
        "Erreur lors de la récupération des statistiques du tableau de bord",
    });
  }
};

module.exports = {
  getDashboardStats,
};
