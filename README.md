# CarFinder AI - AI-Native Car Recommendations

CarFinder AI is a single-page Next.js application that recommends cars using a hybrid AI pipeline. It uses Gemini to extract user intent and generate personalized pitches, while handling the primary data filtering locally to remain token-efficient.

---

## 📋 Q&A: Architectural & Design Decisions

### 1. What did you build and why? What did you deliberately cut?
* **What we built**: We built *CarFinder AI*, an interactive platform containing a mock login panel, a search query console with suggested prompts, and a responsive grid displaying the top 3 recommended vehicles. The core recommendation flow uses a two-step LLM pipeline:
  1. **Step 1: Intent Extraction**: Gemini extracts parameters (`max_price`, `transmission`, and `lifestyle_keywords`) from a natural language query into a strict JSON schema.
  2. **Step 2: Local Filtering**: The app filters a 20-car JSON database locally (zero token cost) by price and transmission, sorts them by keyword frequency in reviews/expert summaries, and selects the top 3.
  3. **Step 3: Pitch Generation**: A second Gemini call takes only the original prompt and the 3 selected cars to generate a customized 2-sentence pitch for each.
* **Why we built it**: To prove that AI applications don't need to feed entire databases into prompts. Splitting the logic saves API tokens, decreases latency, and enforces deterministic criteria (like budget limits) locally.
* **What was deliberately cut**:
  * *Production Database*: Used `src/data/cars.json` to store static car specifications rather than setting up an external PostgreSQL/MongoDB instance.
  * *Full Auth Library*: Created a client-state mock authentication (`admin` / `admin123`) to avoid setup overhead.
  * *Image Assets*: Used a single, abstract neon sports car hero illustration rather than generating 20 individual car model images.

---

### 2. What’s your tech stack and why did you pick it?
* **Next.js (App Router)**: Selected for its robust Server Actions (enabling server-side API calls to Gemini securely without exposure of key to client), page routing, and instant compiling.
* **Google Gen AI SDK (`@google/genai`)**: The official SDK to interact with Gemini. It allows us to enforce strict structured JSON schema outputs using Gemini 2.5 Flash.
* **Tailwind CSS (v4)**: Standard modern styling engine. It allowed us to easily build an ultra-premium, dark-themed, glassmorphic visual aesthetic with subtle micro-animations.
* **TypeScript**: Enforces typing contracts between the frontend forms, local processing algorithms, and Gemini's input/output schemas.
* **Lucide React**: Provides lightweight, crisp vector icons to cleanly display vehicle specifications (mileage, safety, gearbox, price).

---

### 3. What did you delegate to AI tools vs. do manually? Where did the tools help most? Where did they get in the way?
* **Manual Tasks**:
  * *Core Recommendation Algorithm*: Designing the filtering, sorting, and edge-case fallback logic (handling cases where zero cars match the budget/transmission).
  * *UX Architecture*: Form validation, session state management, and page layout structuring.
  * *Tie-Breaker Rules*: Implementing secondary safety rating (descending) and price (ascending) ranking for cars with identical lifestyle scores.
* **Delegated to AI**:
  * *Dataset Generation*: Generating the 20-car JSON file containing realistic numbers and rich summaries/reviews filled with lifestyle keywords.
  * *Boilerplate Syntax*: Formatting the Gemini structured JSON schemas and writing repetitive HTML card layouts.
  * *Illustration Asset*: Creating the futuristic hero image using `generate_image`.
* **Where AI Helped Most**: AI excelled at drafting highly realistic mock data and summaries. Writing 20 different car specifications manually would have been slow and error-prone.
* **Where AI Got in the Way**: AI tools are not optimal for core product decisions. Selecting fallback workflows (e.g. ignoring the transmission filter to select closest matches by price) and coordinating internal constraints requires developer experience. Deciding on the exact business rules is a task only an experienced person can handle, as they have absolute awareness of the system context.

---

### 4. If you had another 4 hours, what would you add? (Future Scope)
* **Semantic Search (Soft Filters)**: Rather than relying on simple substring matching for lifestyle keywords, we would run a vector similarity search. We would convert the user's search query into an embedding using Gemini's embedding models (`text-embedding-004`) and match it against pre-computed embeddings of the car's `expert_summary` and `user_reviews` stored in a local vector database. This would capture the "vibe" (e.g., "family friendly," "sporty," "rugged") more accurately.
* **Real-time Image Integration**: Connect to a public car image API (like Unsplash/Pexels) or generate tailored visuals on the fly so each card has its own custom car image.
* **Interactive Compare Drawer**: Allow users to tick checkboxes on the top 3 cards to add them to a side-by-side comparison screen highlighting detailed differences.

---

## 🚀 Getting Started

### 1. Prerequisites
Create a `.env.local` file in the project root and add your Gemini API key:
```env
GEMINI_API_KEY=your_gemini_api_key_here
```

### 2. Run the Development Server
Install dependencies and run the app:
```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to view the application.
Sign in using the mock credentials:
* **Username**: `admin`
* **Password**: `admin123`
