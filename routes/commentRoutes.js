const express = require("express");
const { body } = require("express-validator");
const {
  getCommentsByTask,
  createComment,
  deleteComment,
} = require("../controllers/commentController");
const { protect } = require("../middleware/authMiddleware");
const {
  handleValidationErrors,
} = require("../middleware/validationMiddleware");

const router = express.Router();

// Toutes les routes protégées
router.use(protect);

const commentValidation = [
  body("contenu").notEmpty().withMessage("Le contenu est requis"),
  body("taskId").isMongoId().withMessage("ID de tâche invalide"),
];

router.get("/task/:taskId", getCommentsByTask);
router.post("/", commentValidation, handleValidationErrors, createComment);
router.delete("/:id", deleteComment);

module.exports = router;
