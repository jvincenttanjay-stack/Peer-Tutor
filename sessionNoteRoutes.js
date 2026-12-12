const express = require("express");
const router = express.Router();

const authMiddleware = require("../middleware/authMiddleware");
const roleMiddleware = require("../middleware/roleMiddleware");
const sessionNoteController = require("../controllers/sessionNoteController");

router.get("/", authMiddleware, sessionNoteController.getMyNotes);
router.get("/session/:sessionId", authMiddleware, sessionNoteController.getNotesBySession);

router.post("/", authMiddleware, roleMiddleware("Tutor"), sessionNoteController.createSessionNote);

router.put("/:noteId", authMiddleware, roleMiddleware("Tutor", "Admin"), sessionNoteController.updateSessionNote);
router.delete("/:noteId", authMiddleware, roleMiddleware("Tutor", "Admin"), sessionNoteController.deleteSessionNote);

module.exports = router;