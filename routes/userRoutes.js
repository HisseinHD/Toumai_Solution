const express = require("express");
const { body } = require("express-validator");
const {
  getUsers,
  getUser,
  updateUser,
  deleteUser,
} = require("../controllers/userController");
const { protect } = require("../middleware/authMiddleware");
const { authorize } = require("../middleware/roleMiddleware");
const {
  handleValidationErrors,
} = require("../middleware/validationMiddleware");

const router = express.Router();

// Toutes les routes protégées
router.use(protect);

const updateUserValidation = [
  body("nom").optional().notEmpty().withMessage("Le nom ne peut pas être vide"),
  body("email").optional().isEmail().withMessage("Email invalide"),
  body("poste")
    .optional()
    .notEmpty()
    .withMessage("Le poste ne peut pas être vide"),
];

router.get("/", authorize("admin"), getUsers);
router.get("/:id", getUser);
router.put("/:id", updateUserValidation, handleValidationErrors, updateUser);
router.delete("/:id", authorize("admin"), deleteUser);

module.exports = router;
