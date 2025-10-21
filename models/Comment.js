const mongoose = require("mongoose");

const commentSchema = new mongoose.Schema(
  {
    contenu: {
      type: String,
      required: [true, "Le contenu du commentaire est requis"],
      trim: true,
      maxlength: [1000, "Le commentaire ne peut pas dépasser 1000 caractères"],
    },
    auteur: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: [true, "L'auteur est requis"],
    },
    taskId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Task",
      required: [true, "La tâche est requise"],
    },
    type: {
      type: String,
      enum: ["commentaire", "mise à jour"],
      default: "commentaire",
    },
    pieceJointe: {
      nom: String,
      url: String,
      typeFichier: String,
    },
  },
  {
    timestamps: true,
  }
);

// Index pour les performances
commentSchema.index({ taskId: 1, createdAt: -1 });
commentSchema.index({ auteur: 1 });

module.exports = mongoose.model("Comment", commentSchema);
