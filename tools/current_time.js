export const currentTimeTool = {
  type: "function",
  function: {
    name: "get_current_time",
    description: "取得現在的台灣時間",
    parameters: {
      type: "object",
      properties: {} // 無參數
    }
  }
};

export async function getCurrentTime() {
  const timeStr = new Date().toLocaleString("zh-TW", { timeZone: "Asia/Taipei" });
  return { time: timeStr };
}