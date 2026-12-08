
import dotenv from "dotenv";

dotenv.config();

const port = Number(process.env.PORT || 3000);
const mongoUri = process.env.MONGODB_URI?.trim();
const youtubeApiKey = process.env.YOUTUBE_API_KEY?.trim();

if (!mongoUri) {
  throw new Error("MONGODB_URI is missing in .env");
}

if (!youtubeApiKey) {
  throw new Error("YOUTUBE_API_KEY is missing in .env");
}

if (!Number.isInteger(port) || port < 1 || port > 65535) {
  throw new Error("Invalid PORT in .env");
}

export const env = {
  port,
  mongoUri,
  youtubeApiKey,
  appApiKey: process.env.APP_API_KEY?.trim() || undefined,
};
