const express = require("express");
const { getDashboardStats } = require("../controllers/dashboardController");
const { protect } = require("../middleware/authMiddleware");

const router = express.Router();

// Toutes les routes sont protégées
router.use(protect);

// ✅ Route principale corrigée
router.get("/", getDashboardStats);

module.exports = router;
