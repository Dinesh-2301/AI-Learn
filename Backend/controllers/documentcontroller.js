import Document from "../models/Document.js";
import { extractTextFromPDF } from "../utils/pdfparse.js";
import { chunkText } from "../utils/textChunker.js";
import fs from "fs/promises";
import path from "path";
import { fileURLToPath } from "url";
import mongoose from "mongoose";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

/* =========================================================
   @desc    Upload Document
   @route   POST /api/documents
   @access  Private
========================================================= */
export const uploadDocument = async (req, res, next) => {
  try {
    if (!req.file) {
      return res.status(400).json({
        success: false,
        error: "Please upload a valid PDF document",
      });
    }

    const { title } = req.body;

    if (!title || title.trim() === "") {
      await fs.unlink(req.file.path).catch(() => {});
      return res.status(400).json({
        success: false,
        error: "Title is required",
      });
    }

    const baseUrl = `http://localhost:${process.env.PORT || 8000}`;
    const fileUrl = `${baseUrl}/uploads/${req.file.filename}`;

    const document = await Document.create({
      userid: req.user._id,
      title: title.trim(),
      filename: req.file.originalname,
      filepath: fileUrl,
      filesize: req.file.size,
      status: "processing",
    });

    // Background processing — non-blocking
    processPDF(document._id, req.file.path);

    res.status(201).json({
      success: true,
      data: document,
      message: "Document uploaded successfully",
    });

  } catch (error) {
    if (req.file) {
      await fs.unlink(req.file.path).catch(() => {});
    }
    next(error);
  }
};

/* =========================================================
   Helper: Process PDF in background
========================================================= */
const processPDF = async (documentId, filePath) => {
  try {
    console.log(`⏳ Processing document ${documentId} from ${filePath}`);

    // check file exists before parsing
    await fs.access(filePath);

    const text = await extractTextFromPDF(filePath);

    if (!text || text.trim() === "") {
      throw new Error("No text could be extracted from PDF");
    }

    const chunks = chunkText(text, 500, 50);

    await Document.findByIdAndUpdate(documentId, {
      extractedText: text,
      chunks,
      status: "completed",
    });

    console.log(`✅ Document ${documentId} processed successfully`);

  } catch (error) {
    console.error(`❌ Error processing document ${documentId}:`, error.message);

    await Document.findByIdAndUpdate(documentId, {
      status: "failed",
    }).catch(() => {});
  }
};

/* =========================================================
   @desc    Get All User Documents
   @route   GET /api/documents
   @access  Private
========================================================= */
export const getDocuments = async (req, res, next) => {
  try {
    const documents = await Document.aggregate([
      {
        $match: {
          userid: new mongoose.Types.ObjectId(req.user._id),
        },
      },
      {
        $lookup: {
          from: "flashcards",
          localField: "_id",
          foreignField: "documentId",
          as: "flashcards",
        },
      },
      {
        $lookup: {
          from: "quizzes",
          localField: "_id",
          foreignField: "documentId",
          as: "quizzes",
        },
      },
      {
        $addFields: {
          flashcardCount: { $size: "$flashcards" },
          quizCount: { $size: "$quizzes" },
        },
      },
      {
        $project: {
          extractedText: 0,
          chunks: 0,
          flashcards: 0,
          quizzes: 0,
        },
      },
      {
        $sort: { createdAt: -1 },
      },
    ]);

    res.status(200).json({
      success: true,
      count: documents.length,
      data: documents,
    });

  } catch (error) {
    next(error);
  }
};

/* =========================================================
   @desc    Get Document by ID
   @route   GET /api/documents/:id
   @access  Private
========================================================= */
export const getDocumentById = async (req, res, next) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({
        success: false,
        error: "Invalid document ID",
      });
    }

    const document = await Document.findOne({
      _id: req.params.id,
      userid: req.user._id,
    }).select("-chunks");

    if (!document) {
      return res.status(404).json({
        success: false,
        error: "Document not found",
      });
    }

    res.status(200).json({
      success: true,
      data: document,
    });

  } catch (error) {
    next(error);
  }
};

/* =========================================================
   @desc    Update Document
   @route   PUT /api/documents/:id
   @access  Private
========================================================= */
export const updateDocument = async (req, res, next) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({
        success: false,
        error: "Invalid document ID",
      });
    }

    if (!req.body.title || req.body.title.trim() === "") {
      return res.status(400).json({
        success: false,
        error: "Title is required",
      });
    }

    const document = await Document.findOneAndUpdate(
      { _id: req.params.id, userid: req.user._id },
      { title: req.body.title.trim() },
      { new: true, runValidators: true }
    );

    if (!document) {
      return res.status(404).json({
        success: false,
        error: "Document not found",
      });
    }

    res.status(200).json({
      success: true,
      data: document,
    });

  } catch (error) {
    next(error);
  }
};

/* =========================================================
   @desc    Delete Document
   @route   DELETE /api/documents/:id
   @access  Private
========================================================= */
export const deleteDocument = async (req, res, next) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({
        success: false,
        error: "Invalid document ID",
      });
    }

    const document = await Document.findOne({
      _id: req.params.id,
      userid: req.user._id,
    });

    if (!document) {
      return res.status(404).json({
        success: false,
        error: "Document not found",
      });
    }

    // delete physical file
    if (document.filepath) {
      const filename = document.filepath.split("/uploads/")[1];
      if (filename) {
        const localPath = path.join(__dirname, "../../uploads", filename);
        await fs.unlink(localPath).catch((err) => {
          console.warn(`Could not delete file: ${localPath}`, err.message);
        });
      }
    }

    await document.deleteOne();

    res.status(200).json({
      success: true,
      message: "Document deleted successfully",
    });

  } catch (error) {
    next(error);
  }
};
