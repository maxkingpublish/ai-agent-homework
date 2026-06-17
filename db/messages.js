import { mkdirSync, existsSync } from "node:fs";
import { join } from "node:path";
import { Low } from "lowdb";
import { JSONFile } from "lowdb/node";

const HISTORY_DIR = ".history";

// 確保歷史紀錄資料夾存在
if (!existsSync(HISTORY_DIR)) mkdirSync(HISTORY_DIR, { recursive: true });

// 以當下時間命名 json 檔案
const filename = `${new Date().toISOString().replace(/[:.]/g, "-")}.json`;
const adapter = new JSONFile(join(HISTORY_DIR, filename));
const db = new Low(adapter, { messages: [] });

await db.read();

export async function initMessage(systemPrompt) {
  if (db.data.messages.length === 0) {
    db.data.messages.push({ role: "developer", content: systemPrompt });
    await db.write();
  }
}

export async function addMessage(content, role = "user") {
  db.data.messages.push({ role, content });
  await db.write();
}

export function getMessages() {
  return db.data.messages;
}