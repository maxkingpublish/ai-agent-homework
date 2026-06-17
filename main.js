// main.js
import { input } from "@inquirer/prompts";
import OpenAI from "openai";
import { OPENAI_API_KEY } from "./config.js";
import { convertUnitTool, convertUnit } from "./tools/unit_converter.js";

const client = new OpenAI({ apiKey: OPENAI_API_KEY });
const DEFAULT_MODEL = "gpt-4o-mini";

// 註冊工具
const AVAILABLE_TOOLS = {
  convert_unit: convertUnit,
};
const tools = [convertUnitTool];

const messages = [
  { role: "developer", content: "你是一個實用的生活助手。當使用者詢問單位換算時，請務必呼叫 convert_unit 工具來計算精確數值，不要自己通靈計算。" }
];

async function main() {
  console.log("🔧 單位換算助手已上線！可以問我溫度、距離或重量的換算。輸入 'exit' 結束。");

  try {
    while (true) {
      const userQuestion = (await input({ message: "你：" })).trim();
      
      if (userQuestion === "") continue;
      if (userQuestion.toLowerCase() === "exit") break;

      messages.push({ role: "user", content: userQuestion });

      // 第一段：問 LLM 要不要呼叫 tool
      process.stdout.write("思考中...\r");
      let response = await client.chat.completions.create({
        model: DEFAULT_MODEL,
        messages,
        tools,
        tool_choice: "auto",
      });

      const message = response.choices[0].message;
      messages.push(message);

      // 如果 LLM 決定呼叫工具
      if (message.tool_calls?.length > 0) {
        for (const toolCall of message.tool_calls) {
          const args = JSON.parse(toolCall.function.arguments);
          console.log(`\x1b[2K\r[系統提示] 呼叫工具：${toolCall.function.name}，參數：`, args);
          
          // 執行工具邏輯
          const result = await AVAILABLE_TOOLS[toolCall.function.name](args);
          
          // 將結果記錄回 messages 陣列
          messages.push({
            role: "tool",
            tool_call_id: toolCall.id,
            content: JSON.stringify(result),
          });
        }

        // 第二段：把 tool 結果塞回去，請 LLM 組織人話
        process.stdout.write("整理答案中...\r");
        response = await client.chat.completions.create({
          model: DEFAULT_MODEL,
          messages,
        });
        messages.push(response.choices[0].message);
      }

      // 清除 Loading 文字並輸出最終回答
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