const mongoose = require('mongoose');

const CompetitorSchema = new mongoose.Schema({
    name: String,
    website: String,
    rating: Number,
    location: String,
    reason: String
});

const AnalysisResultSchema = new mongoose.Schema({
    websiteUrl: {
        type: String,
        required: true,
        index: true
    },
    region: {
        type: String,
        required: true,
        index: true
    },
    category: {
        type: String,
        required: true
    },
    competitors: [CompetitorSchema],
    lastUpdated: {
        type: Date,
        default: Date.now
    }
});

// Compound index for efficient lookup
AnalysisResultSchema.index({ websiteUrl: 1, region: 1 }, { unique: true });

module.exports = mongoose.model('AnalysisResult', AnalysisResultSchema);
