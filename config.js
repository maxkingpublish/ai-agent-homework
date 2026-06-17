import "dotenv/config";

export const OPENAI_API_KEY = process.env.OPENAI_API_KEY;
export const QDRANT_URL = process.env.QDRANT_URL;
export const QDRANT_API_KEY = process.env.QDRANT_API_KEY;

if (!OPENAI_API_KEY || !QDRANT_URL) {
  console.error("請檢查 .env 檔案是否已設定 OPENAI_API_KEY 與 QDRANT_URL");
  process.exit(1);
}