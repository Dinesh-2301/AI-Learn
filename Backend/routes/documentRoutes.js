import express from "express";
import {
  uploadDocument,
  getDocuments,
  getDocumentById,
  updateDocument,
  deleteDocument
} from "../controllers/documentcontroller.js";

import { protect } from "../middleware/auth.js";
import upload from "../config/multer.js";

const router = express.Router();

// protect all routes
router.use(protect);

// POST /api/documents
router.post("/", upload.single("file"), uploadDocument);

// GET /api/documents
router.get("/", getDocuments);

// GET /api/documents/:id
router.get("/:id", getDocumentById);

// PUT /api/documents/:id
router.put("/:id", updateDocument);

// DELETE /api/documents/:id
router.delete("/:id", deleteDocument);

export default router;