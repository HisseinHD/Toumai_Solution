const jwt = require("jsonwebtoken");
const User = require("../models/User");

const protect = async (req, res, next) => {
  try {
    let token;

    if (
      req.headers.authorization &&
      req.headers.authorization.startsWith("Bearer")
    ) {
      token = req.headers.authorization.split(" ")[1];
    }

    if (!token) {
      return res.status(401).json({
        success: false,
        message: "Accès non autorisé - Token manquant",
      });
    }

    try {
      const decoded = jwt.verify(token, process.env.JWT_SECRET);
      req.user = await User.findById(decoded.id).select("-password");

      if (!req.user) {
        return res.status(401).json({
          success: false,
          message: "Utilisateur non trouvé",
        });
      }

      if (!req.user.isActive) {
        return res.status(401).json({
          success: false,
          message: "Compte utilisateur désactivé",
        });
      }

      next();
    } catch (error) {
      return res.status(401).json({
        success: false,
        message: "Token invalide",
      });
    }
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Erreur d'authentification",
    });
  }
};

module.exports = { protect };
