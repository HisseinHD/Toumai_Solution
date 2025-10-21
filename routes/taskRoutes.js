const express = require("express");
const { body } = require("express-validator");
const {
  getTasks,
  getTask,
  getTasksByProject,
  createTask,
  updateTask,
  deleteTask,
} = require("../controllers/taskController");
const { protect } = require("../middleware/authMiddleware");
const {
  handleValidationErrors,
} = require("../middleware/validationMiddleware");

const router = express.Router();

// Toutes les routes protégées
router.use(protect);

const taskValidation = [
  body("titre").notEmpty().withMessage("Le titre est requis"),
  body("projetId").isMongoId().withMessage("ID de projet invalide"),
  body("assigneA").isMongoId().withMessage("ID d'utilisateur assigné invalide"),
  body("echeance").isISO8601().withMessage("Date d'échéance invalide"),
];

router.get("/", getTasks);
router.get("/project/:projectId", getTasksByProject);
router.get("/:id", getTask);
router.post("/", taskValidation, handleValidationErrors, createTask);
router.put("/:id", taskValidation, handleValidationErrors, updateTask);
router.delete("/:id", deleteTask);

module.exports = router;
