const Task = require("../models/Task");
const Project = require("../models/Project");
const {
  notifyNewTask,
  notifyTaskCompleted,
} = require("../utils/sendNotification");

// @desc    Récupérer toutes les tâches avec pagination
// @route   GET /api/tasks
// @access  Private
const getTasks = async (req, res) => {
  try {
    let query = {};

    // Filtrage par projet si fourni
    if (req.query.projectId) {
      query.projetId = req.query.projectId;
    }

    // Filtrage par statut si fourni
    if (req.query.statut) {
      query.statut = req.query.statut;
    }

    // Filtrage par assignation si fourni
    if (req.query.assigneA) {
      query.assigneA = req.query.assigneA;
    }

    // Si l'utilisateur n'est pas admin, limiter la visibilité
    if (req.user.role !== "admin") {
      const userProjects = await Project.find({
        $or: [{ chefDeProjet: req.user.id }, { membres: req.user.id }],
      }).select("_id");

      const projectIds = userProjects.map((project) => project._id);

      query.$or = [
        { assigneA: req.user.id },
        { projetId: { $in: projectIds } },
      ];
    }

    // Pagination
    const page = parseInt(req.query.page, 10) || 1;
    const limit = parseInt(req.query.limit, 10) || 5;
    const skip = (page - 1) * limit;

    const total = await Task.countDocuments(query);

    const tasks = await Task.find(query)
      .populate("projetId", "titre statut")
      .populate("assigneA", "nom email poste")
      .sort({ echeance: 1 })
      .skip(skip)
      .limit(limit);

    res.json({
      success: true,
      count: tasks.length,
      total,
      currentPage: page,
      totalPages: Math.ceil(total / limit),
      data: tasks,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Erreur lors de la récupération des tâches",
    });
  }
};

// @desc    Récupérer les tâches d'un projet
// @route   GET /api/tasks/project/:projectId
// @access  Private
const getTasksByProject = async (req, res) => {
  try {
    const project = await Project.findById(req.params.projectId);

    if (!project) {
      return res.status(404).json({
        success: false,
        message: "Projet non trouvé",
      });
    }

    // Vérifier les permissions
    if (
      req.user.role !== "admin" &&
      project.chefDeProjet.toString() !== req.user.id &&
      !project.membres.includes(req.user.id)
    ) {
      return res.status(403).json({
        success: false,
        message: "Accès non autorisé à ce projet",
      });
    }

    const tasks = await Task.find({ projetId: req.params.projectId })
      .populate("assigneA", "nom email poste")
      .sort({ echeance: 1 });

    res.json({
      success: true,
      count: tasks.length,
      data: tasks,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Erreur lors de la récupération des tâches du projet",
    });
  }
};

// @desc    Récupérer une tâche
// @route   GET /api/tasks/:id
// @access  Private
const getTask = async (req, res) => {
  try {
    const task = await Task.findById(req.params.id)
      .populate("projetId", "titre statut membres chefDeProjet")
      .populate("assigneA", "nom email poste");

    if (!task) {
      return res.status(404).json({
        success: false,
        message: "Tâche non trouvée",
      });
    }

    const project = task.projetId;

    // Vérifier les permissions
    if (
      req.user.role !== "admin" &&
      project.chefDeProjet.toString() !== req.user.id &&
      !project.membres.includes(req.user.id) &&
      task.assigneA._id.toString() !== req.user.id
    ) {
      return res.status(403).json({
        success: false,
        message: "Accès non autorisé à cette tâche",
      });
    }

    res.json({
      success: true,
      data: task,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Erreur lors de la récupération de la tâche",
    });
  }
};

// @desc    Créer une tâche
// @route   POST /api/tasks
// @access  Private
const createTask = async (req, res) => {
  try {
    const project = await Project.findById(req.body.projetId);

    if (!project) {
      return res.status(404).json({
        success: false,
        message: "Projet non trouvé",
      });
    }

    // Vérifier les permissions
    if (
      req.user.role !== "admin" &&
      project.chefDeProjet.toString() !== req.user.id
    ) {
      return res.status(403).json({
        success: false,
        message: "Seul le chef de projet ou un admin peut créer des tâches",
      });
    }

    const task = await Task.create(req.body);
    const populatedTask = await Task.findById(task._id)
      .populate("projetId", "titre statut")
      .populate("assigneA", "nom email poste");

    // Notifier l'utilisateur assigné
    if (task.assigneA.toString() !== req.user.id) {
      await notifyNewTask(populatedTask, task.assigneA);
    }

    res.status(201).json({
      success: true,
      data: populatedTask,
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message,
    });
  }
};

// @desc    Mettre à jour une tâche
// @route   PUT /api/tasks/:id
// @access  Private
const updateTask = async (req, res) => {
  try {
    let task = await Task.findById(req.params.id).populate(
      "projetId",
      "chefDeProjet membres"
    );

    if (!task) {
      return res.status(404).json({
        success: false,
        message: "Tâche non trouvée",
      });
    }

    const project = task.projetId;
    const isProjectManager = project.chefDeProjet.toString() === req.user.id;
    const isAssignedUser = task.assigneA.toString() === req.user.id;

    if (req.user.role !== "admin" && !isProjectManager && !isAssignedUser) {
      return res.status(403).json({
        success: false,
        message: "Accès non autorisé",
      });
    }

    if (req.user.role === "membre" && !isProjectManager) {
      const allowedUpdates = ["statut", "progression", "tempsReel"];
      const updateKeys = Object.keys(req.body);
      const invalidUpdates = updateKeys.filter(
        (key) => !allowedUpdates.includes(key)
      );

      if (invalidUpdates.length > 0) {
        return res.status(403).json({
          success: false,
          message: `Vous ne pouvez modifier que: ${allowedUpdates.join(", ")}`,
        });
      }
    }

    const oldStatus = task.statut;

    task = await Task.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    })
      .populate("projetId", "titre statut")
      .populate("assigneA", "nom email poste");

    if (req.body.statut === "terminée" && oldStatus !== "terminée") {
      await notifyTaskCompleted(task, req.user.id);
    }

    res.json({
      success: true,
      data: task,
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message,
    });
  }
};

// @desc    Supprimer une tâche
// @route   DELETE /api/tasks/:id
// @access  Private
const deleteTask = async (req, res) => {
  try {
    const task = await Task.findById(req.params.id).populate(
      "projetId",
      "chefDeProjet"
    );

    if (!task) {
      return res.status(404).json({
        success: false,
        message: "Tâche non trouvée",
      });
    }

    if (
      req.user.role !== "admin" &&
      task.projetId.chefDeProjet.toString() !== req.user.id
    ) {
      return res.status(403).json({
        success: false,
        message: "Seul le chef de projet ou un admin peut supprimer des tâches",
      });
    }

    await Task.findByIdAndDelete(req.params.id);

    res.json({
      success: true,
      message: "Tâche supprimée avec succès",
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Erreur lors de la suppression de la tâche",
    });
  }
};

module.exports = {
  getTasks,
  getTask,
  getTasksByProject,
  createTask,
  updateTask,
  deleteTask,
};
