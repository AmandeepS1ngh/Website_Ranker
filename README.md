# Competitive Website Finder (Backend)

A production-ready Node.js backend system that accepts a website URL and region, automatically determines the business category using AI (Llama 3 via Groq), and finds top ranked competitors in that specific category and location.

## 🚀 Tech Stack

*   **Runtime**: Node.js & Express
*   **Database**: MongoDB (for caching results)
*   **AI Engine**: Groq SDK (Llama-3.3-70b-versatile)
    *   *Fallback*: Rule-based keyword matching
*   **Discovery**: Serper.dev API (Google Places/Search)
*   **Scraping**: Axios & Cheerio
*   **Logging**: Winston

## ⚙️ Prerequisites

*   Node.js (v16+)
*   MongoDB (installed locally or URI)
*   API Keys:
    *   **Serper API Key** (for competitor search)
    *   **Groq API Key** (for AI categorization)

## 🛠️ Installation

1.  **Clone the repository** (or navigate to folder):
    ```bash
    cd RANKED_WEBSITES
    ```

2.  **Install dependencies**:
    ```bash
    npm install
    ```

3.  **Configure Environment**:
    Create a `.env` file in the root directory (already set up):
    ```env
    PORT=5000
    MONGO_URI=mongodb://localhost:27017/competitive-website-finder
    
    # External APIs
    SERP_API_KEY=your_serper_key
    GROQ_API_KEY=your_groq_key
    ```

## 🏃‍♂️ Running the Server

**Start the server:**
```bash
npm start
```
*   The server runs on `http://localhost:5000`.
*   Frontend (Minimal) is available at `http://localhost:5000`.

## 🔌 API Usage

**Endpoint**: `POST /api/competitors`

**Request Body**:
```json
{
  "websiteUrl": "https://example.com",
  "region": "Chandigarh"
}
```

**Response**:
```json
{
  "input": { "website": "...", "region": "..." },
  "category": "Dental Clinic",
  "competitors": [
    {
      "name": "Competitor Name",
      "website": "http://...",
      "rating": 4.8,
      "location": "Chandigarh",
      "reason": "Competitor in Dental Clinic"
    },
    ...
  ],
  "cached": false
}
```

## 📂 Project Structure

*   `src/controllers`: Request handlers.
*   `src/services`: Business logic (Scraping, AI Analysis, Discovery).
*   `src/models`: Mongoose schemas.
*   `src/utils`: Helpers, Logger, Error Handler.
*   `public`: Minimal frontend assets.

## 🛡️ Notes
*   **Resilience**: Server handles MongoDB connection failures gracefully (disables caching).
*   **AI Reliability**: Uses Groq as primary, with a robust keyword dictionary as backup if AI fails.
