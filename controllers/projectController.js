const Project = require("../models/Project");
const Task = require("../models/Task");
const { createNotification } = require("../utils/sendNotification");

// @desc    Récupérer tous les projets
// @route   GET /api/projects
// @access  Private
const getProjects = async (req, res) => {
  try {
    let query = {};

    // Si l'utilisateur n'est pas admin, il ne voit que ses projets
    if (req.user.role !== "admin") {
      query = {
        $or: [{ chefDeProjet: req.user.id }, { membres: req.user.id }],
      };
    }

    const projects = await Project.find(query)
      .populate("chefDeProjet", "nom email poste")
      .populate("membres", "nom email poste")
      .sort({ createdAt: -1 });

    res.json({
      success: true,
      count: projects.length,
      data: projects,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Erreur lors de la récupération des projets",
    });
  }
};

// @desc    Récupérer un projet
// @route   GET /api/projects/:id
// @access  Private
const getProject = async (req, res) => {
  try {
    const project = await Project.findById(req.params.id)
      .populate("chefDeProjet", "nom email poste")
      .populate("membres", "nom email poste");

    if (!project) {
      return res.status(404).json({
        success: false,
        message: "Projet non trouvé",
      });
    }

    // Vérifier les permissions
    if (
      req.user.role !== "admin" &&
      project.chefDeProjet._id.toString() !== req.user.id &&
      !project.membres.some((member) => member._id.toString() === req.user.id)
    ) {
      return res.status(403).json({
        success: false,
        message: "Accès non autorisé à ce projet",
      });
    }

    res.json({
      success: true,
      data: project,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Erreur lors de la récupération du projet",
    });
  }
};

// @desc    Créer un projet
// @route   POST /api/projects
// @access  Private/Admin
const createProject = async (req, res) => {
  try {
    const project = await Project.create({
      ...req.body,
      chefDeProjet: req.body.chefDeProjet || req.user.id,
    });

    const populatedProject = await Project.findById(project._id)
      .populate("chefDeProjet", "nom email poste")
      .populate("membres", "nom email poste");

    // Notifier les membres du projet
    if (populatedProject.membres && populatedProject.membres.length > 0) {
      for (const membre of populatedProject.membres) {
        await createNotification({
          type: "projet_assigné",
          titre: "Nouveau projet assigné",
          message: `Vous avez été ajouté au projet "${project.titre}"`,
          utilisateur: membre._id,
          lien: `/projects/${project._id}`,
          metadata: {
            projectId: project._id,
          },
        });
      }
    }

    res.status(201).json({
      success: true,
      data: populatedProject,
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message,
    });
  }
};

// @desc    Mettre à jour un projet
// @route   PUT /api/projects/:id
// @access  Private
// @desc    Mettre à jour un projet
// @route   PUT /api/projects/:id
// @access  Private
const updateProject = async (req, res) => {
  try {
    let project = await Project.findById(req.params.id);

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
        message: "Accès non autorisé",
      });
    }

    // SOLUTION TEMPORAIRE : Mettre à jour sans validation
    Object.keys(req.body).forEach(key => {
      if (req.body[key] !== undefined) {
        project[key] = req.body[key];
      }
    });

    // Valider manuellement les dates
    if (req.body.dateDebut || req.body.dateFin) {
      const dateDebut = req.body.dateDebut ? new Date(req.body.dateDebut) : project.dateDebut;
      const dateFin = req.body.dateFin ? new Date(req.body.dateFin) : project.dateFin;
      
      if (dateFin <= dateDebut) {
        return res.status(400).json({
          success: false,
          message: "La date de fin doit être après la date de début",
        });
      }
    }

    await project.save();

    const populatedProject = await Project.findById(project._id)
      .populate("chefDeProjet", "nom email poste")
      .populate("membres", "nom email poste");

    res.json({
      success: true,
      data: populatedProject,
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message,
    });
  }
};

// @desc    Supprimer un projet
// @route   DELETE /api/projects/:id
// @access  Private/Admin
const deleteProject = async (req, res) => {
  try {
    const project = await Project.findById(req.params.id);

    if (!project) {
      return res.status(404).json({
        success: false,
        message: "Projet non trouvé",
      });
    }

    // Supprimer aussi toutes les tâches associées
    await Task.deleteMany({ projetId: req.params.id });

    await Project.findByIdAndDelete(req.params.id);

    res.json({
      success: true,
      message: "Projet et tâches associées supprimés avec succès",
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Erreur lors de la suppression du projet",
    });
  }
};

module.exports = {
  getProjects,
  getProject,
  createProject,
  updateProject,
  deleteProject,
};
