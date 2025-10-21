const mongoose = require("mongoose");

const projectSchema = new mongoose.Schema(
  {
    titre: {
      type: String,
      required: [true, "Le titre du projet est requis"],
      trim: true,
      maxlength: [100, "Le titre ne peut pas dépasser 100 caractères"],
    },
    description: {
      type: String,
      required: [true, "La description du projet est requise"],
      trim: true,
    },
    dateDebut: {
      type: Date,
      required: [true, "La date de début est requise"],
    },
    dateFin: {
      type: Date,
      required: [true, "La date de fin est requise"],
      validate: {
        validator: function (value) {
          return value > this.dateDebut;
        },
        message: "La date de fin doit être après la date de début",
      },
    },
    chefDeProjet: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: [true, "Le chef de projet est requis"],
    },
    membres: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
      },
    ],
    statut: {
      type: String,
      enum: ["en attente", "en cours", "terminé", "annulé"],
      default: "en attente",
    },
    priorite: {
      type: String,
      enum: ["basse", "moyenne", "haute"],
      default: "moyenne",
    },
    budget: {
      type: Number,
      min: 0,
    },
  },
  {
    timestamps: true,
  }
);

// Index pour les recherches
projectSchema.index({ statut: 1, dateFin: 1 });
projectSchema.index({ chefDeProjet: 1 });

module.exports = mongoose.model("Project", projectSchema);
