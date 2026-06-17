import { input } from "@inquirer/prompts";
import OpenAI from "openai";
import { OPENAI_API_KEY } from "./config.js";
import { currentTimeTool, getCurrentTime } from "./tools/current_time.js";
import { youbikeTool, getYoubikeByArea } from "./tools/youbike.js";

const client = new OpenAI({ apiKey: OPENAI_API_KEY });
const DEFAULT_MODEL = "gpt-4o-mini";

// 註冊兩個工具
const AVAILABLE_TOOLS = {
  get_current_time: getCurrentTime,
  get_youbike_by_area: getYoubikeByArea,
};
const tools = [currentTimeTool, youbikeTool];

const messages = [
  { 
    role: "developer", 
    content: "你是一個貼心的台北市生活助手。你可以查詢「現在時間」以及「台北市各行政區的 YouBike 站點資訊」。當使用者問時間，請呼叫時間工具；問腳踏車，請呼叫 YouBike 工具。如果使用者兩個都問，請同時呼叫這兩個工具並整合回答。" 
  }
];

async function main() {
  console.log("🚲 YouBike 與時間雙工具助手已上線！輸入 'exit' 結束。");

  try {
    while (true) {
      const userQuestion = (await input({ message: "你：" })).trim();
      
      if (userQuestion === "") continue;
      if (userQuestion.toLowerCase() === "exit") break;

      messages.push({ role: "user", content: userQuestion });

      process.stdout.write("思考中...\r");
      let response = await client.chat.completions.create({
        model: DEFAULT_MODEL,
        messages,
        tools,
        tool_choice: "auto",
      });

      const message = response.choices[0].message;
      messages.push(message);

      // 檢查是否呼叫了工具 (可能是多個)
      if (message.tool_calls?.length > 0) {
        for (const toolCall of message.tool_calls) {
          const args = JSON.parse(toolCall.function.arguments);
          console.log(`\x1b[2K\r[系統] 呼叫工具：${toolCall.function.name}`, args);
          
          const result = await AVAILABLE_TOOLS[toolCall.function.name](args);
          
          messages.push({
            role: "tool",
            tool_call_id: toolCall.id,
            content: JSON.stringify(result),
          });
        }

        // 把工具結果塞回去，讓 LLM 總結
        process.stdout.write("整理答案中...\r");
        response = await client.chat.completions.create({
          model: DEFAULT_MODEL,
          messages,
        });
        messages.push(response.choices[0].message);
      }

      process.stdout.write("\x1b[2K\r");
      console.log(`助手：\n${messages[messages.length - 1].content}\n`);
    }
  } catch (err) {
    if (err.name === "ExitPromptError") {
      console.log("\n再見！");
    } else {
      console.error("\n發生錯誤：", err);
    }
  }
}

main();