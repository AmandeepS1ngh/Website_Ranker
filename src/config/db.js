const mongoose = require('mongoose');
const { MONGO_URI } = require('./env');
const logger = require('../utils/logger');

const connectDB = async () => {
    try {
        await mongoose.connect(MONGO_URI, { serverSelectionTimeoutMS: 5000 }); // 5s timeout
        logger.info('MongoDB Connected Successfully');
    } catch (error) {
        logger.warn(`MongoDB Connection Failed: ${error.message}`);
        logger.warn('Running without Database persistence (Caching disabled).');
        // process.exit(1); // Do not exit, allow server to run
    }
};

module.exports = connectDB;
