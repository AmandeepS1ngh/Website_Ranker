const axios = require('axios');
const { GOOGLE_PLACES_API_KEY, SERP_API_KEY } = require('../config/env');
const logger = require('../utils/logger');

/**
 * Finds competitors using external APIs.
 * @param {string} category - Detected category (e.g. "Pizza Restaurant")
 * @param {string} region - Region (e.g. "Chandigarh")
 */
async function findCompetitors(category, region) {
    const query = `${category} in ${region}`;
    logger.info(`Searching for competitors: ${query}`);

    let competitors = [];

    // 1. Try Serper API (Preferred if key exists)
    if (SERP_API_KEY) {
        try {
            logger.info('Using Serper API for discovery');
            const response = await axios.post(
                'https://google.serper.dev/places',
                { q: query, gl: 'in' }, // gl: 'in' for India, can be dynamic
                {
                    headers: {
                        'X-API-KEY': SERP_API_KEY,
                        'Content-Type': 'application/json'
                    }
                }
            );

            if (response.data.places) {
                competitors = response.data.places.map(place => ({
                    name: place.title,
                    address: place.address,
                    rating: place.rating,
                    ratingCount: place.ratingCount,
                    website: place.website, // Serper sometimes returns this
                    phone: place.phoneNumber,
                    location: region,
                    source: 'Serper API'
                }));
            }
        } catch (error) {
            logger.error(`Serper API Error: ${error.message}`);
        }
    }

    // 2. Try Google Places API (Fallback)
    else if (GOOGLE_PLACES_API_KEY) {
        try {
            const response = await axios.get(
                `https://maps.googleapis.com/maps/api/place/textsearch/json`,
                {
                    params: {
                        query: query,
                        key: GOOGLE_PLACES_API_KEY,
                    },
                }
            );

            if (response.data.results) {
                competitors = response.data.results.map(place => ({
                    name: place.name,
                    address: place.formatted_address,
                    rating: place.rating,
                    place_id: place.place_id,
                    location: region,
                    source: 'Google Places'
                }));
            }
        } catch (error) {
            logger.error(`Google Places API Error: ${error.message}`);
        }
    }

    // 3. Mock Data if no results
    if (competitors.length === 0) {
        logger.info("No competitors found via API or no keys. Using mock data.");
        return generateMockCompetitors(category, region);
    }

    return competitors;
}

function generateMockCompetitors(category, region) {
    return [
        {
            name: `${category} Alpha`,
            website: `https://alpha-${category.replace(/\s+/g, '').toLowerCase()}.com`,
            rating: 4.8,
            location: `${region} Center`,
            reason: "High rated market leader"
        },
        {
            name: `Top ${category} Solutions`,
            website: `https://top-${category.replace(/\s+/g, '').toLowerCase()}.com`,
            rating: 4.5,
            location: `${region} North`,
            reason: "Strong local presence"
        },
        {
            name: `${region} ${category} Hub`,
            website: `https://${region.toLowerCase()}-${category.replace(/\s+/g, '').toLowerCase()}.com`,
            rating: 4.2,
            location: `${region} South`,
            reason: "Direct competitor in same niche"
        },
        {
            name: `Premium ${category}`,
            website: `https://premium-${category.replace(/\s+/g, '').toLowerCase()}.io`,
            rating: 4.9,
            location: `${region} West`,
            reason: "Premium pricing strategy"
        }
    ];
}

module.exports = { findCompetitors };
