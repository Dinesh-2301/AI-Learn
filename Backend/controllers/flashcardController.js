import Flashcard from "../models/Flashcard.js";
// @desc    Get flashcards for a document
// @route   GET /api/flashcards/:documentId
// @access  Private
export const getFlashcards = async (req, res, next) => {
    try {
        const flashcards = await Flashcard.find({
            userId: req.user._id,
            documentId: req.params.documentId,
        })
            .populate("documentId", "titleName")
            .sort({ createdAt: -1 });

        res.json({
            success: true,
            count: flashcards.length,
            data: flashcards,
        })
    }catch (error) {
        next(error);
    }
};

// @desc    Get all flashcards for the user
// @route   GET /api/flashcards
// @access  Private
export const getAllFlashcards = async (req, res, next) => {
    try {
       const flascards = await Flashcard.find({ userId: req.user._id })
            .populate("documentId", "titleName")
            .sort({ createdAt: -1 });
        
        res.status(200).json({
            success: true,
            count: flascards.length,
            data: flascards,
        });
    }catch (error) {
        next(error);
    }
};

// @desc    Review a flashcard (update review stats)
// @route   POST /api/flashcards/:cardId/review
// @access  Private
export const reviewFlashcards = async (req, res, next) => {
    try {  const flashcard = await Flashcard.findOne({
            'cards._id': req.params.cardId,
            userId: req.user._id,
        });

        if (!flashcard) {
            return res.status(404).json({
                success: false,
                message: "Flashcard not found",
            });
        }
        const cardIndex = flashcard.cards.findIndex(card => card._id.toString() === req.params.cardId);
        if (cardIndex === -1) {
            return res.status(404).json({
                success: false,
                message: "Card not found in flashcard set",
            });
        }
        //update review info 
        flashcardSet.cards[cardIndex].lastReviewed = new Date();
        flashcardSet.cards[cardIndex].reviewCount += 1;

        await flashcardSet.save();

        res.json({
            success: true,
            data: flashcardSet,
            message: "Flashcard review updated",
        });
    }catch (error) {
        next(error);
    }
};

// @desc    Toggle flashcard star
// @route   POST /api/flashcards/:cardId/star
// @access  Private
export const toggleStarFlashcard = async (req, res, next) => {
    try {
        const flashcardSet = await Flashcard.findOne({
            'cards._id': req.params.cardId,
            userId: req.user._id,
        });
        if (!flashcardSet) {
            return res.status(404).json({
                success: false,
                message: "Flashcard not found",
                statuscode: 404,
            });
        }
        const cardIndex = flashcardSet.cards.findIndex(card => card._id.toString() === req.params.cardId);
        if (cardIndex === -1) {
            return res.status(404).json({
                success: false,
                message: "Card not found in flashcard set",
                statuscode: 404,
            });
        }
        // Toggle star
        flashcardSet.cards[cardIndex].isStarred = !flashcardSet.cards[cardIndex].isStarred;

        await flashcardSet.save();

        res.json({
            success: true,
            data: flashcardSet,
            message: `Flashcard ${flashcardSet.cards[cardIndex].isStarred ? 'starred' : 'unstarred'} successfully`,
        });
    } catch (error) {
        next(error);
    }
};

// @desc    Delete a flashcard
// @route   DELETE /api/flashcards/:cardId
// @access  Private
export const deleteFlashcard = async (req, res, next) => {
    try {
        const flashcardSet = await Flashcard.findOne({
            _id: req.params.id,
            userId: req.user._id,
        });
        if (!flashcardSet) {
            return res.status(404).json({
                success: false,
                message: "Flashcard not found",
                statuscode: 404,
            });
        }
        await flashcardSet.deleteOne();
        res.status(200).json({
            success: true,
            message: "Flashcard deleted successfully",
        });
    }catch (error) {
        next(error);
    }
};
