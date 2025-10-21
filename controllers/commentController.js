const Comment = require("../models/Comment");
const Task = require("../models/Task");
const { createNotification } = require("../utils/sendNotification");

// @desc    Récupérer les commentaires d'une tâche
// @route   GET /api/comments/task/:taskId
// @access  Private
const getCommentsByTask = async (req, res) => {
  try {
    const task = await Task.findById(req.params.taskId).populate(
      "projetId",
      "membres chefDeProjet"
    );

    if (!task) {
      return res.status(404).json({
        success: false,
        message: "Tâche non trouvé",
      });
    }

    // Vérifier les permissions
    const project = task.projetId;
    if (
      req.user.role !== "admin" &&
      project.chefDeProjet.toString() !== req.user.id &&
      !project.membres.includes(req.user.id) &&
      task.assigneA.toString() !== req.user.id
    ) {
      return res.status(403).json({
        success: false,
        message: "Accès non autorisé à cette tâche",
      });
    }

    const comments = await Comment.find({ taskId: req.params.taskId })
      .populate("auteur", "nom email poste")
      .sort({ createdAt: 1 });

    res.json({
      success: true,
      count: comments.length,
      data: comments,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Erreur lors de la récupération des commentaires",
    });
  }
};

// @desc    Créer un commentaire
// @route   POST /api/comments
// @access  Private
const createComment = async (req, res) => {
  try {
    const { contenu, taskId, type } = req.body;

    const task = await Task.findById(taskId).populate(
      "projetId",
      "membres chefDeProjet"
    );

    if (!task) {
      return res.status(404).json({
        success: false,
        message: "Tâche non trouvé",
      });
    }

    // Vérifier les permissions
    const project = task.projetId;
    if (
      req.user.role !== "admin" &&
      project.chefDeProjet.toString() !== req.user.id &&
      !project.membres.includes(req.user.id) &&
      task.assigneA.toString() !== req.user.id
    ) {
      return res.status(403).json({
        success: false,
        message: "Accès non autorisé à cette tâche",
      });
    }

    const comment = await Comment.create({
      contenu,
      taskId,
      type: type || "commentaire",
      auteur: req.user.id,
    });

    const populatedComment = await Comment.findById(comment._id).populate(
      "auteur",
      "nom email poste"
    );

    // Notifier les personnes concernées (sauf l'auteur du commentaire)
    const usersToNotify = [
      task.assigneA,
      project.chefDeProjet,
      ...project.membres.filter((member) => member.toString() !== req.user.id),
    ];

    const uniqueUsers = [...new Set(usersToNotify.map((id) => id.toString()))];

    for (const userId of uniqueUsers) {
      if (userId !== req.user.id) {
        await createNotification({
          type: "commentaire",
          titre: "Nouveau commentaire",
          message: `${req.user.nom} a commenté la tâche "${task.titre}"`,
          utilisateur: userId,
          lien: `/tasks/${taskId}`,
          metadata: {
            taskId: taskId,
            commentId: comment._id,
          },
        });
      }
    }

    res.status(201).json({
      success: true,
      data: populatedComment,
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message,
    });
  }
};

// @desc    Supprimer un commentaire
// @route   DELETE /api/comments/:id
// @access  Private
const deleteComment = async (req, res) => {
  try {
    const comment = await Comment.findById(req.params.id);

    if (!comment) {
      return res.status(404).json({
        success: false,
        message: "Commentaire non trouvé",
      });
    }

    // Vérifier les permissions (seul l'auteur ou un admin peut supprimer)
    if (
      req.user.role !== "admin" &&
      comment.auteur.toString() !== req.user.id
    ) {
      return res.status(403).json({
        success: false,
        message: "Vous ne pouvez supprimer que vos propres commentaires",
      });
    }

    await Comment.findByIdAndDelete(req.params.id);

    res.json({
      success: true,
      message: "Commentaire supprimé avec succès",
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Erreur lors de la suppression du commentaire",
    });
  }
};

module.exports = {
  getCommentsByTask,
  createComment,
  deleteComment,
};
