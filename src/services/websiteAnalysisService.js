const axios = require('axios');
const cheerio = require('cheerio');
const Groq = require('groq-sdk');
const { GROQ_API_KEY } = require('../config/env');
const logger = require('../utils/logger');

// Initialize Groq conditionally
let groq;

if (GROQ_API_KEY) {
    groq = new Groq({ apiKey: GROQ_API_KEY });
}

/**
 * Scrapes metadata and content from the target website.
 */
async function scrapeWebsiteContent(url) {
    try {
        const { data } = await axios.get(url, {
            headers: {
                'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
                'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,image/webp,*/*;q=0.8',
                'Accept-Language': 'en-US,en;q=0.5'
            },
            timeout: 8000
        });
        const $ = cheerio.load(data);

        const title = $('title').text().trim();
        const description = $('meta[name="description"]').attr('content') || '';
        const h1 = $('h1').map((i, el) => $(el).text()).get().join(' ');
        const keywords = $('meta[name="keywords"]').attr('content') || '';

        // Get text from important tags, limit length
        const bodySnippet = $('body').text().replace(/\s+/g, ' ').trim().substring(0, 1500);

        return { title, description, h1, bodySnippet, keywords };
    } catch (error) {
        logger.warn(`Scraping failed for ${url}: ${error.message}`);
        return { title: '', description: '', h1: '', bodySnippet: '', keywords: '' };
    }
}

/**
 * Determines the business category using Groq (Llama 3).
 * STRATEGY: Rule-Based Match -> AI (Groq) -> Fallback
 */
async function determineCategory(websiteData, url) {
    const combinedText = `${url} ${websiteData.title} ${websiteData.description} ${websiteData.keywords} ${websiteData.h1}`.toLowerCase();

    // 1. PRIMARY: AI (Groq)
    if (groq) {
        const prompt = `
      Analyze the following website and provide a structured JSON response.
      
      Website URL: ${url}
      Title: ${websiteData.title}
      Description: ${websiteData.description}
      Header: ${websiteData.h1}
      Snippet: ${websiteData.bodySnippet}
      
      Instructions:
      1. Identify the core service or business type.
      2. Return valid JSON only: { "category": "String" }
      3. Do not include any explanation or markdown formatting outside the JSON.
    `;

        try {
            logger.info(`Sending to Groq (Llama-3)...`);
            const completion = await groq.chat.completions.create({
                messages: [{ role: "user", content: prompt }],
                model: "llama-3.3-70b-versatile",
                temperature: 0.1,
                response_format: { type: "json_object" }
            });

            const responseContent = completion.choices[0]?.message?.content;
            logger.info(`Groq response: ${responseContent}`);

            const parsed = JSON.parse(responseContent);
            if (parsed.category && parsed.category !== "Local Business" && parsed.category !== "General Business") {
                return parsed.category;
            }
        } catch (error) {
            logger.error(`Groq API Error: ${error.message}`);
        }
    }

    // 2. FALLBACK: Keyword / Rule-Based Matching
    logger.info("Using Keyword Fallback for classification");

    const categories = {
        "dental": ["dentist", "dental", "teeth", "orthodontist", "root canal", "clinic", "implant", "lifecare"],
        "car_rental": ["car rental", "rent a car", "taxi", "cab", "self drive", "booking", "revv", "zoomcar", "miles", "car"],
        "restaurant": ["restaurant", "food", "dining", "cafe", "bistro", "takeaway", "kitchen", "bakery", "bar"],
        "hotel": ["hotel", "stay", "room", "resort", "accommodation", "booking", "guest house"],
        "real_estate": ["real estate", "property", "flats", "apartments", "realtor", "commercial", "housing"],
        "hospital": ["hospital", "clinic", "doctor", "medical", "healthcare", "surgery", "patient"],
        "school": ["school", "college", "university", "education", "academy", "institute", "learning", "classes"],
        "marketing": ["marketing", "seo", "digital agency", "advertising", "branding", "web design"],
        "gym": ["gym", "fitness", "workout", "trainer", "yoga", "crossfit"],
        "lawyer": ["lawyer", "advocate", "legal", "attorney", "law firm"],
        "accountant": ["chartered accountant", "tax", "audit", "gst", "accounting", "ca firm"]
    };

    for (const [cat, keywords] of Object.entries(categories)) {
        const urlOrTitle = (url + " " + websiteData.title).toLowerCase();
        if (keywords.some(kw => urlOrTitle.includes(kw))) {
            logger.info(`Rule-based match found: ${cat}`);
            return cat.split('_').map(w => w.charAt(0).toUpperCase() + w.slice(1)).join(' ');
        }
    }

    // 3. FINAL FALLBACK: General
    return "Local Business";
}

module.exports = {
    analyzeWebsite: async (url) => {
        const content = await scrapeWebsiteContent(url);
        const category = await determineCategory(content, url);
        return { content, category };
    }
};
