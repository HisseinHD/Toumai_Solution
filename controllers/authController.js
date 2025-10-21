const User = require("../models/User");
const generateToken = require("../utils/generateToken");
const { createNotification } = require("../utils/sendNotification");

// @desc    Inscription utilisateur
// @route   POST /api/auth/register
// @access  Public
const register = async (req, res) => {
  try {
    const { nom, email, password, poste, role } = req.body;

    // Vérifier si l'utilisateur existe déjà
    const userExists = await User.findOne({ email });
    if (userExists) {
      return res.status(400).json({
        success: false,
        message: "Un utilisateur avec cet email existe déjà",
      });
    }

    // Créer l'utilisateur
    const user = await User.create({
      nom,
      email,
      password,
      poste,
      role: role || "membre",
    });

    if (user) {
      // Créer une notification de bienvenue
      await createNotification({
        type: "projet_assigné",
        titre: "Bienvenue sur Toumai Solutions",
        message: `Bienvenue ${user.nom} ! Votre compte a été créé avec succès.`,
        utilisateur: user._id,
        lien: "/dashboard",
      });

      res.status(201).json({
        success: true,
        data: {
          _id: user._id,
          nom: user.nom,
          email: user.email,
          role: user.role,
          poste: user.poste,
          token: generateToken(user._id),
        },
      });
    }
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message,
    });
  }
};

// @desc    Connexion utilisateur
// @route   POST /api/auth/login
// @access  Public
const login = async (req, res) => {
  try {
    const { email, password } = req.body;

    // Vérifier l'email et le mot de passe
    if (!email || !password) {
      return res.status(400).json({
        success: false,
        message: "Veuillez fournir un email et un mot de passe",
      });
    }

    // Vérifier si l'utilisateur existe et le mot de passe est correct
    const user = await User.findOne({ email }).select("+password");

    if (!user || !(await user.correctPassword(password, user.password))) {
      return res.status(401).json({
        success: false,
        message: "Email ou mot de passe incorrect",
      });
    }

    if (!user.isActive) {
      return res.status(401).json({
        success: false,
        message: "Compte désactivé. Contactez l'administrateur.",
      });
    }

    res.json({
      success: true,
      data: {
        _id: user._id,
        nom: user.nom,
        email: user.email,
        role: user.role,
        poste: user.poste,
        token: generateToken(user._id),
      },
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Erreur lors de la connexion",
    });
  }
};

// @desc    Récupérer le profil utilisateur
// @route   GET /api/auth/me
// @access  Private
const getMe = async (req, res) => {
  try {
    const user = await User.findById(req.user.id);

    res.json({
      success: true,
      data: user,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Erreur serveur",
    });
  }
};

module.exports = {
  register,
  login,
  getMe,
};
