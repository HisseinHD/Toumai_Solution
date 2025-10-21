const mongoose = require("mongoose");

const taskSchema = new mongoose.Schema(
  {
    titre: {
      type: String,
      required: [true, "Le titre de la tâche est requis"],
      trim: true,
      maxlength: [100, "Le titre ne peut pas dépasser 100 caractères"],
    },
    description: {
      type: String,
      trim: true,
    },
    priorite: {
      type: String,
      enum: ["basse", "moyenne", "haute", "urgente"],
      default: "moyenne",
    },
    echeance: {
      type: Date,
      required: [true, "La date d'échéance est requise"],
    },
    projetId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Project",
      required: [true, "Le projet est requis"],
    },
    assigneA: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: [true, "L'assignation est requise"],
    },
    statut: {
      type: String,
      enum: ["à faire", "en cours", "en revue", "terminée", "bloquée"],
      default: "à faire",
    },
    progression: {
      type: Number,
      min: 0,
      max: 100,
      default: 0,
    },
    tags: [String],
    tempsEstime: {
      type: Number, // en heures
      min: 0,
    },
    tempsReel: {
      type: Number, // en heures
      min: 0,
      default: 0,
    },
  },
  {
    timestamps: true,
  }
);

// Index pour les performances
taskSchema.index({ projetId: 1, statut: 1 });
taskSchema.index({ assigneA: 1, echeance: 1 });
taskSchema.index({ echeance: 1 });

// Middleware pour mettre à jour la progression en fonction du statut
taskSchema.pre("save", function (next) {
  if (this.statut === "terminée" && this.progression !== 100) {
    this.progression = 100;
  } else if (this.statut === "en cours" && this.progression < 50) {
    this.progression = 50;
  }
  next();
});

module.exports = mongoose.model("Task", taskSchema);
