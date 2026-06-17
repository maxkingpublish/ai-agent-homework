import { qdrant, embed, COLLECTION_NAME, EMBEDDING_DIM } from "../lib/qdrant.js";

// 準備 5 筆知識內容
const spots = [
  { name: "阿里山", description: "位於嘉義，以日出、雲海、神木、森林鐵路及晚霞並稱「阿里山五奇」聞名，是台灣著名的避暑勝地。" },
  { name: "日月潭", description: "位於南投，是台灣最大的半淡水湖，湖面如鏡，四面環山，適合騎乘自行車環湖或搭船遊覽。" },
  { name: "太魯閣", description: "位於花蓮，以雄偉壯麗的大理岩峽谷景觀聞名於世，擁有燕子口、九曲洞等令人驚嘆的自然奇觀。" },
  { name: "墾丁", description: "位於台灣最南端的屏東，擁有美麗的白沙灘、珊瑚礁與熱帶氣候，是水上活動與享受陽光的度假天堂。" },
  { name: "陽明山", description: "位於台北近郊，以火山地形、溫泉及豐富的自然生態著稱，春天可賞櫻花與海芋，秋天可賞芒草。" }
];

async function initDB() {
  console.log("🚀 開始初始化知識庫...");

  try {
    // 建立 Collection (若已存在會重建)
    await qdrant.recreateCollection(COLLECTION_NAME, {
      vectors: { size: EMBEDDING_DIM, distance: "Cosine" },
    });
    console.log(`✅ 已建立 Collection: ${COLLECTION_NAME}`);

    const points = [];
    
    // 逐筆轉換向量並準備寫入
    for (let i = 0; i < spots.length; i++) {
      const spot = spots[i];
      console.log(`正在轉換向量: ${spot.name}...`);
      
      const vector = await embed(`${spot.name}：${spot.description}`);
      
      points.push({
        id: i + 1,
        vector: vector,
        payload: {
          name: spot.name,
          description: spot.description
        }
      });
    }

    // 寫入資料庫
    await qdrant.upsert(COLLECTION_NAME, { wait: true, points });
    console.log(`🎉 成功寫入 ${points.length} 筆資料到 Qdrant！`);

  } catch (error) {
    console.error("❌ 初始化失敗:", error);
  }
}

initDB();