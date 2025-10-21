// seed-data.js - Données de démonstration
const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");
require("dotenv").config();

const User = require("./models/User");
const Project = require("./models/Project");
const Task = require("./models/Task");

const seedData = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI);
    console.log("🌱 Démarrage du seeding...");

    // Nettoyer la base
    await User.deleteMany({});
    await Project.deleteMany({});
    await Task.deleteMany({});

    // Créer utilisateurs
    const admin = await User.create({
      nom: "Admin Toumai",
      email: "admin@toumai.com",
      password: "admin123",
      poste: "Administrateur",
      role: "admin",
    });

    const membre1 = await User.create({
      nom: "Marie Developer",
      email: "marie@toumai.com",
      password: "member123",
      poste: "Développeur Frontend",
    });

    const membre2 = await User.create({
      nom: "Pierre Designer",
      email: "pierre@toumai.com",
      password: "member123",
      poste: "UI/UX Designer",
    });

    // Créer projet
    const project = await Project.create({
      titre: "Application Toumai Solutions",
      description:
        "Développement de la plateforme interne de gestion de projets",
      dateDebut: new Date("2024-01-01"),
      dateFin: new Date("2024-06-30"),
      chefDeProjet: admin._id,
      membres: [membre1._id, membre2._id],
      statut: "en cours",
      priorite: "haute",
    });

    // Créer tâches
    await Task.create([
      {
        titre: "Conception de la base de données",
        description: "Créer le schéma MongoDB et les relations",
        priorite: "haute",
        echeance: new Date("2024-02-01"),
        projetId: project._id,
        assigneA: admin._id,
        statut: "terminée",
      },
      {
        titre: "Développement backend",
        description: "Implémenter les API REST avec Node.js/Express",
        priorite: "haute",
        echeance: new Date("2024-03-15"),
        projetId: project._id,
        assigneA: membre1._id,
        statut: "en cours",
      },
      {
        titre: "Design de l interface",
        description: "Créer les maquettes et prototypes",
        priorite: "moyenne",
        echeance: new Date("2024-02-28"),
        projetId: project._id,
        assigneA: membre2._id,
        statut: "à faire",
      },
    ]);

    console.log("✅ Données de démonstration créées avec succès!");
    console.log("👤 Admin: admin@toumai.com / admin123");
    console.log(
      "👥 Membres: marie@toumai.com / member123, pierre@toumai.com / member123"
    );

    process.exit(0);
  } catch (error) {
    console.error("❌ Erreur lors du seeding:", error);
    process.exit(1);
  }
};

seedData();
