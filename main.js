import { input } from "@inquirer/prompts";
import { searchSpots } from "./lib/qdrant.js";

async function main() {
  console.log("🔍 台灣景點知識庫搜尋已啟動！輸入 'exit' 結束。");

  while (true) {
    const query = (await input({ message: "請輸入你想找什麼樣的景點：" })).trim();
    
    if (query === "") continue;
    if (query.toLowerCase() === "exit") break;

    try {
      process.stdout.write("搜尋中...\r");
      const results = await searchSpots(query, 2); // 為了排版，每次取前2名
      process.stdout.write("\x1b[2K\r");

      console.log(`\n以下是為您找到的相關結果：`);
      results.forEach((r, i) => {
        console.log(`[${i + 1}] ${r.name} (相似度分數: ${r.score.toFixed(4)})`);
        console.log(`    描述: ${r.description}\n`);
      });
    } catch (error) {
      console.error("\n搜尋失敗，請確認 Qdrant 是否連線正常且已匯入資料。");
      console.error(error.message);
    }
  }
}

main();