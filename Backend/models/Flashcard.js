import mongoose from 'mongoose';

const flashcardSchema = new mongoose.Schema(
  {
        userid: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true,
        },
        documentId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Document",
            required: true,
        },
        cards: [
            {
                question: {
                    type: String,
                    required: true,
                },
                answer: {
                    type: String,
                    required: true,
                },
                difficulty: {
                    type: String,
                    enum: ["easy", "medium", "hard"],
                    required: true,
                },
                lastReviewed: {
                    type: Date,
                    default: 0,
                },
                reviewCount: {
                    type: Number,
                    default: 0,
                },
                isstarred: {
                    type: Boolean,
                    default: false,
                },
            },
        ],
    },
    {
        timestamps: true,
    
    }
);
flashcardSchema.index({ userid: 1, documentId: 1 }, { unique: true });

const Flashcard = mongoose.model("Flashcard", flashcardSchema);

export default Flashcard;