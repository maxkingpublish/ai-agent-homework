import { QdrantClient } from "@qdrant/js-client-rest";
import OpenAI from "openai";
import { QDRANT_URL, QDRANT_API_KEY, OPENAI_API_KEY } from "../config.js";

// 初始化 Qdrant 與 OpenAI 客戶端
export const qdrant = new QdrantClient({
  url: QDRANT_URL,
  ...(QDRANT_API_KEY && { apiKey: QDRANT_API_KEY }),
});

const openai = new OpenAI({ apiKey: OPENAI_API_KEY });

export const COLLECTION_NAME = "taiwan_spots";
export const EMBEDDING_DIM = 1536; // text-embedding-3-small 的維度

// 將文字轉換為向量
export async function embed(text) {
  const res = await openai.embeddings.create({
    model: "text-embedding-3-small",
    input: text,
  });
  return res.data[0].embedding;
}

// 搜尋知識庫
export async function searchSpots(query, limit = 3) {
  const vector = await embed(query);
  const results = await qdrant.search(COLLECTION_NAME, {
    vector,
    limit,
    with_payload: true, // 拿回原始資料
  });
  
  return results.map((r) => ({
    score: r.score,
    name: r.payload.name,
    description: r.payload.description,
  }));
}