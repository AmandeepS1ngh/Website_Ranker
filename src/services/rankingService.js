/**
 * Process raw competitor list to rank and filter.
 */
function processCompetitors(rawCompetitors, originalCategory) {
    // 1. Remove duplicates by name
    const seen = new Set();
    const unique = [];

    for (const comp of rawCompetitors) {
        if (!seen.has(comp.name)) {
            seen.add(comp.name);
            // Ensure basic fields
            comp.rating = comp.rating || 0;
            comp.website = comp.website || ''; // Many Google Places results might lack website in basic listing
            unique.push(comp);
        }
    }

    // 2. Rank by Rating (Desc)
    unique.sort((a, b) => {
        // If ratings are equal or missing, prefer ones with 'website' available
        if ((b.rating || 0) !== (a.rating || 0)) {
            return (b.rating || 0) - (a.rating || 0);
        }
        return (b.website ? 1 : 0) - (a.website ? 1 : 0);
    });

    // 3. Format & Limit
    return unique.slice(0, 10).map(comp => ({
        name: comp.name,
        website: comp.website || '',
        rating: comp.rating || 'N/A',
        location: comp.location || comp.address || 'Unknown',
        reason: comp.reason || `Competitor in ${originalCategory}`
    }));
}

module.exports = { processCompetitors };
