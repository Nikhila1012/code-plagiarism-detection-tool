const mongoose = require('mongoose');
const AnalysisSchema = new mongoose.Schema({
    analysisId: { type: String, required: true, unique: true },
    uploadedFiles: [{
        originalname: String,
        filename: String,
        path: String,
        size: Number,
    }],
    results: { type: Array, default: [] }, // Array of similarity objects
    statistics: {
        highestSimilarity: Number,
        averageSimilarity: Number,
        totalComparisons: Number
    },
    riskSummary: {
        highRiskPairs: Number,
        mediumRiskPairs: Number,
        lowRiskPairs: Number
    },
    createdAt: { type: Date, default: Date.now }
});
module.exports = mongoose.model('Analysis', AnalysisSchema);