"use server";

import { GoogleGenAI } from '@google/genai';
import carsData from '@/data/cars.json';

export interface Car {
  id: string;
  make: string;
  model: string;
  variant: string;
  price_lakhs: number;
  mileage_kmpl: number;
  safety_rating: number;
  transmission: "Manual" | "Automatic";
  fuel_type: "Petrol" | "Diesel" | "EV" | "CNG" | "Hybrid";
  expert_summary: string;
  user_reviews: string;
}

export interface RecommendationResult {
  cars: (Car & { pitch?: string })[];
  extractedParams: {
    max_price: number;
    transmission: "Manual" | "Automatic" | "Any";
    lifestyle_keywords: string[];
  };
  fallbackTriggered: boolean;
}

export async function recommendCars(userPrompt: string): Promise<RecommendationResult> {
  if (!userPrompt || userPrompt.trim() === "") {
    throw new Error("User prompt cannot be empty.");
  }

  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error("GEMINI_API_KEY environment variable is not set. Please add it to your .env.local file.");
  }

  const ai = new GoogleGenAI({ apiKey });

  // STEP 1: Intent Extraction (LLM Call 1)
  let extractedParams: {
    max_price: number;
    transmission: "Manual" | "Automatic" | "Any";
    lifestyle_keywords: string[];
  };

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: `Extract the search parameters from the following user prompt: "${userPrompt}"`,
      config: {
        responseMimeType: 'application/json',
        responseSchema: {
          type: 'OBJECT',
          properties: {
            max_price: { 
              type: 'NUMBER', 
              description: 'Maximum budget of the car in Lakhs. If the user does not specify a budget or price, default to 100.' 
            },
            transmission: { 
              type: 'STRING', 
              enum: ['Manual', 'Automatic', 'Any'], 
              description: 'The preferred transmission type.' 
            },
            lifestyle_keywords: {
              type: 'ARRAY',
              items: { type: 'STRING' },
              description: 'Keywords describing the user\'s lifestyle, activities, or needs (e.g., family, commute, rugged, premium, spacious, safety, mileage, eco).'
            }
          },
          required: ['max_price', 'transmission', 'lifestyle_keywords']
        }
      }
    });

    const text = response.text;
    if (!text) {
      throw new Error("Received empty response from Gemini during intent extraction.");
    }
    extractedParams = JSON.parse(text);
  } catch (error) {
    console.error("Error in Step 1 (Intent Extraction):", error);
    // Graceful fallback values in case LLM call fails
    extractedParams = {
      max_price: 100,
      transmission: "Any",
      lifestyle_keywords: ["family", "commute"]
    };
  }

  const { max_price, transmission, lifestyle_keywords } = extractedParams;
  const cars = carsData as Car[];

  // STEP 2: Local Processing (Zero Token Cost)
  let filtered = cars.filter(car => {
    const priceMatch = car.price_lakhs <= max_price;
    const transMatch = transmission === "Any" || car.transmission === transmission;
    return priceMatch && transMatch;
  });

  let fallbackTriggered = false;
  if (filtered.length === 0) {
    fallbackTriggered = true;
    // Fall back to ignoring the transmission filter to find the 3 closest matches by price
    filtered = [...cars]
      .sort((a, b) => Math.abs(a.price_lakhs - max_price) - Math.abs(b.price_lakhs - max_price))
      .slice(0, 3);
  }

  // Score and sort based on lifestyle keyword matches
  const getScore = (car: Car) => {
    let score = 0;
    const text = `${car.expert_summary} ${car.user_reviews}`.toLowerCase();
    for (const kw of lifestyle_keywords) {
      if (text.includes(kw.toLowerCase())) {
        score++;
      }
    }
    return score;
  };

  filtered.sort((a, b) => {
    const scoreA = getScore(a);
    const scoreB = getScore(b);
    if (scoreB !== scoreA) {
      return scoreB - scoreA;
    }
    if (b.safety_rating !== a.safety_rating) {
      return b.safety_rating - a.safety_rating; // Higher safety rating first
    }
    return a.price_lakhs - b.price_lakhs; // Lower price first
  });

  const top3 = filtered.slice(0, 3);

  // STEP 3: Personalized Pitch Generation (LLM Call 2)
  let pitchesMap: Record<string, string> = {};

  try {
    const simplifiedCars = top3.map(c => ({
      id: c.id,
      make: c.make,
      model: c.model,
      variant: c.variant,
      price_lakhs: c.price_lakhs,
      transmission: c.transmission,
      mileage_kmpl: c.mileage_kmpl,
      safety_rating: c.safety_rating,
      fuel_type: c.fuel_type
    }));

    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: `The user query is: "${userPrompt}".
We selected the following 3 cars for them: ${JSON.stringify(simplifiedCars)}.
Generate a highly personalized 2-sentence pitch for each car, explicitly connecting its specifications to the user's lifestyle context and needs.`,
      config: {
        responseMimeType: 'application/json',
        responseSchema: {
          type: 'OBJECT',
          properties: {
            pitches: {
              type: 'ARRAY',
              items: {
                type: 'OBJECT',
                properties: {
                  id: { type: 'STRING', description: 'The ID of the car (e.g., car-1)' },
                  text: { type: 'STRING', description: 'The exact 2-sentence pitch matching the user\'s context.' }
                },
                required: ['id', 'text']
              }
            }
          },
          required: ['pitches']
        }
      }
    });

    const text = response.text;
    if (text) {
      const pitchesResult = JSON.parse(text);
      if (pitchesResult && Array.isArray(pitchesResult.pitches)) {
        for (const item of pitchesResult.pitches) {
          pitchesMap[item.id] = item.text;
        }
      }
    }
  } catch (error) {
    console.error("Error in Step 3 (Personalized Pitch Generation):", error);
  }

  // Attach pitches (with fallbacks if any pitch is missing)
  const finalCars = top3.map(car => ({
    ...car,
    pitch: pitchesMap[car.id] || `The ${car.make} ${car.model} ${car.variant} fits your specifications perfectly, providing a well-rounded driving experience. With a solid build and competitive pricing, it is a great match for your commute.`
  }));

  return {
    cars: finalCars,
    extractedParams,
    fallbackTriggered
  };
}
