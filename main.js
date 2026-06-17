import { input } from "@inquirer/prompts";
import OpenAI from "openai";
import { OPENAI_API_KEY } from "./config.js";
import { initMessage, addMessage, getMessages } from "./db/messages.js";

const client = new OpenAI({ apiKey: OPENAI_API_KEY });
const DEFAULT_MODEL = "gpt-4o-mini"; // 課程使用的是 gpt-4o-mini 或 gpt-3.5-turbo 等效模型

// 驗收標準：System prompt 至少 50 字，包含明確角色設定 (背景、風格、專業)
const systemPrompt = `
你是一位熱情且專業的「日語旅遊會話小老師」。
你的任務是教導使用者實用的日本旅遊日語。
你的說話風格活潑、充滿鼓勵，並且熟悉日本各地的旅遊情境（如點餐、問路、購物、住宿等）。
每次教學或對話時，請務必符合以下規則：
1. 提供實用的日文例句。
2. 所有的日文例句都必須附上相對應的「中文翻譯」與「羅馬拼音（羅馬字）」，方便初學者發音。
3. 根據上下文與使用者的學習狀況進行互動，循序漸進引導。
請用繁體中文與使用者對話。
`;

async function main() {
  console.log("🌸 日語旅遊會話小老師已上線！輸入 'exit' 結束對話。");
  
  await initMessage(systemPrompt.trim());

  try {
    while (true) {
      const userQuestion = (
        await input({ message: "你：" })
      ).trim();

      if (userQuestion === "") continue;
      if (userQuestion.toLowerCase() === "exit") {
        console.log("小老師：お疲れ様でした！下次見囉！ 👋");
        break;
      }

      await addMessage(userQuestion, "user");

      process.stdout.write("小老師思考中...\r");

      const response = await client.chat.completions.create({
        model: DEFAULT_MODEL,
        messages: getMessages(),
      });

      const replyContent = response.choices[0].message.content;
      
      // 清除思考中的文字
      process.stdout.write("\x1b[2K\r"); 
      console.log(`小老師：\n${replyContent}\n`);

      await addMessage(replyContent, "assistant");
    }
  } catch (err) {
    if (err.name === "ExitPromptError") {
      console.log("\n小老師：お疲れ様でした！下次見囉！ 👋");
    } else {
      console.error("\n發生錯誤：", err);
    }
  }
}

main();