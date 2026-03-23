import mongoose from "mongoose";

const documentSchema = new mongoose.Schema(
  {
    userid: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },

    title: {
      type: String,
      required: [true, "Please provide document title"],
      trim: true,
    },

    filename: {
      type: String,
      required: [true, "Please provide document file name"],
      trim: true,
    },

    filepath: {
      type: String,
      required: true, // ❌ you wrote "requride"
    },

    filesize: {
      type: Number,
      required: true,
    },

    extractedText: {
      type: String,
      default: "",
    },

    chunks: [
      {
        content: {
          type: String,
          required: true,
        },
        pageNumber: {
          type: Number,
          default: 0,
        },
        chunkIndex: {
          type: Number,
          default: 0,
        },
      },
    ],

    // ✅ These fields must be INSIDE the schema object
    uploadDate: {
      type: Date,
      default: Date.now,
    },

    lastAccessed: {
      type: Date,
      default: Date.now,
    },

    status: {
      type: String,
      enum: ["processing", "completed", "failed"],
      default: "processing",
    },
  },
  {
    timestamps: true, // createdAt & updatedAt auto added
  }
);

documentSchema.index({ userid: 1, uploadDate: -1 });

const Document = mongoose.model("Document", documentSchema);

export default Document;