const mongoose = require("mongoose");

const notificationSchema = new mongoose.Schema(
  {
    type: {
      type: String,
      required: [true, "Le type de notification est requis"],
      enum: [
        "nouvelle_tache",
        "tache_terminee",
        "echeance_approche",
        "commentaire",
        "projet_assigné",
        "statut_modifie",
      ],
    },
    titre: {
      type: String,
      required: [true, "Le titre de la notification est requis"],
    },
    message: {
      type: String,
      required: [true, "Le message de la notification est requis"],
    },
    utilisateur: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: [true, "L'utilisateur est requis"],
    },
    lien: {
      type: String, // URL ou route pour redirection
    },
    estVu: {
      type: Boolean,
      default: false,
    },
    dateVu: Date,
    metadata: {
      type: Map,
      of: mongoose.Schema.Types.Mixed,
    },
  },
  {
    timestamps: true,
  }
);

// Index pour les performances
notificationSchema.index({ utilisateur: 1, estVu: 1 });
notificationSchema.index({ createdAt: -1 });

module.exports = mongoose.model("Notification", notificationSchema);
