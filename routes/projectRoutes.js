const express = require("express");
const { body } = require("express-validator");
const {
  getProjects,
  getProject,
  createProject,
  updateProject,
  deleteProject,
} = require("../controllers/projectController");
const { protect } = require("../middleware/authMiddleware");
const { authorize } = require("../middleware/roleMiddleware");
const {
  handleValidationErrors,
} = require("../middleware/validationMiddleware");

const router = express.Router();

// Toutes les routes protégées
router.use(protect);

const projectValidation = [
  body("titre").notEmpty().withMessage("Le titre est requis"),
  body("description").notEmpty().withMessage("La description est requise"),
  body("dateDebut").isISO8601().withMessage("Date de début invalide"),
  body("dateFin").isISO8601().withMessage("Date de fin invalide"),
  body("chefDeProjet").isMongoId().withMessage("ID de chef de projet invalide"),
];

router.get("/", getProjects);
router.get("/:id", getProject);
router.post(
  "/",
  authorize("admin"),
  projectValidation,
  handleValidationErrors,
  createProject
);
router.put("/:id", projectValidation, handleValidationErrors, updateProject);
router.delete("/:id", authorize("admin"), deleteProject);

module.exports = router;
