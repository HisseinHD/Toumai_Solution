const errorHandler = (err, req, res, next) => {
  let error = { ...err };
  error.message = err.message;

  // Log pour le développement
  console.error("Error Handler:", err);

  // Erreur MongoDB Bad ObjectId
  if (err.name === "CastError") {
    const message = "Ressource non trouvée - ID invalide";
    error = { message, statusCode: 404 };
  }

  // Erreur de duplication MongoDB
  if (err.code === 11000) {
    const field = Object.keys(err.keyValue)[0];
    const message = `Une ressource avec cette ${field} existe déjà`;
    error = { message, statusCode: 400 };
  }

  // Erreur de validation MongoDB
  if (err.name === "ValidationError") {
    const message = Object.values(err.errors)
      .map((val) => val.message)
      .join(", ");
    error = { message, statusCode: 400 };
  }

  // Erreur JWT
  if (err.name === "JsonWebTokenError") {
    const message = "Token JWT invalide";
    error = { message, statusCode: 401 };
  }

  // Token expiré
  if (err.name === "TokenExpiredError") {
    const message = "Token JWT expiré";
    error = { message, statusCode: 401 };
  }

  res.status(error.statusCode || 500).json({
    success: false,
    message: error.message || "Erreur serveur interne",
  });
};

module.exports = errorHandler;
