import "dotenv/config";

export const OPENAI_API_KEY = process.env.OPENAI_API_KEY;

if (!OPENAI_API_KEY) {
  console.error("請檢查 .env 檔案是否已設定 OPENAI_API_KEY");
  process.exit(1);
}