const Notification = require("../models/Notification");

const createNotification = async (notificationData) => {
  try {
    const notification = new Notification(notificationData);
    await notification.save();

    // Ici, vous pourriez intégrer Socket.io pour les notifications en temps réel
    // io.to(notificationData.utilisateur).emit('new_notification', notification);

    return notification;
  } catch (error) {
    console.error("Erreur lors de la création de la notification:", error);
    throw error;
  }
};

const notifyNewTask = async (task, assignedUser) => {
  return await createNotification({
    type: "nouvelle_tache",
    titre: "Nouvelle tâche assignée",
    message: `La tâche "${task.titre}" vous a été assignée`,
    utilisateur: assignedUser,
    lien: `/tasks/${task._id}`,
    metadata: {
      taskId: task._id,
      projectId: task.projetId,
    },
  });
};

const notifyTaskCompleted = async (task, completedBy) => {
  return await createNotification({
    type: "tache_terminee",
    titre: "Tâche terminée",
    message: `La tâche "${task.titre}" a été marquée comme terminée`,
    utilisateur: completedBy,
    lien: `/tasks/${task._id}`,
    metadata: {
      taskId: task._id,
    },
  });
};

const notifyDueDateApproaching = async (task, user) => {
  return await createNotification({
    type: "echeance_approche",
    titre: "Échéance approchante",
    message: `La tâche "${task.titre}" arrive à échéance bientôt`,
    utilisateur: user,
    lien: `/tasks/${task._id}`,
    metadata: {
      taskId: task._id,
      dueDate: task.echeance,
    },
  });
};

module.exports = {
  createNotification,
  notifyNewTask,
  notifyTaskCompleted,
  notifyDueDateApproaching,
};
