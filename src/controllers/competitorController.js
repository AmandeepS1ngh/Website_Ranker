const analysisService = require('../services/websiteAnalysisService');
const discoveryService = require('../services/competitorDiscoveryService');
const rankingService = require('../services/rankingService');
const AnalysisResult = require('../models/AnalysisResult');
const { AppError } = require('../utils/errorHandler');
const logger = require('../utils/logger');
const mongoose = require('mongoose');

exports.findCompetitors = async (req, res, next) => {
    try {
        const { websiteUrl, region } = req.body;

        if (!websiteUrl || !region) {
            throw new AppError('Missing websiteUrl or region', 400);
        }

        // 1. Check Cache (Only if DB is connected)
        let cachedResult = null;
        if (mongoose.connection.readyState === 1) {
            cachedResult = await AnalysisResult.findOne({
                websiteUrl,
                region
            });
        }

        if (cachedResult) {
            // Check if cache is fresh (e.g. less than 7 days old)
            const isFresh = (Date.now() - cachedResult.lastUpdated) < (7 * 24 * 60 * 60 * 1000);
            if (isFresh) {
                logger.info(`Cache hit for ${websiteUrl} in ${region}`);
                return res.json({
                    input: { website: websiteUrl, region },
                    category: cachedResult.category,
                    competitors: cachedResult.competitors,
                    cached: true
                });
            }
        }

        // 2. Analyze Website (Scrape + LLM)
        logger.info(`Analyzing website: ${websiteUrl}`);
        const { category } = await analysisService.analyzeWebsite(websiteUrl);

        if (!category) {
            throw new AppError('Could not determine category for website', 422);
        }

        // 3. Find Competitors
        logger.info(`Finding competitors for category: ${category} in ${region}`);
        const rawCompetitors = await discoveryService.findCompetitors(category, region);

        // 4. Rank & Process
        const rankedCompetitors = rankingService.processCompetitors(rawCompetitors, category);

        // 5. Store/Update Result (Only if DB is connected)
        if (mongoose.connection.readyState === 1) {
            try {
                await AnalysisResult.findOneAndUpdate(
                    { websiteUrl, region },
                    {
                        category,
                        competitors: rankedCompetitors,
                        lastUpdated: Date.now()
                    },
                    { upsert: true, new: true }
                );
            } catch (dbErr) {
                logger.warn(`Failed to cache result: ${dbErr.message}`);
            }
        }

        // 6. Respond
        res.json({
            input: { website: websiteUrl, region },
            category: category,
            competitors: rankedCompetitors,
            cached: false
        });

    } catch (error) {
        next(error);
    }
};
