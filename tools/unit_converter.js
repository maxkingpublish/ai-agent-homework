// tools/unit_converter.js

// 1. 定義工具的 JSON Schema
export const convertUnitTool = {
  type: "function",
  function: {
    name: "convert_unit",
    description: "進行單位換算，支援溫度（攝氏/華氏）、距離（公里/英里）、重量（公斤/磅）",
    parameters: {
      type: "object",
      properties: {
        value: {
          type: "number",
          description: "要換算的數字，例如 25"
        },
        from_unit: {
          type: "string",
          description: "原始單位（例如：C, F, km, mile, kg, lb）"
        },
        to_unit: {
          type: "string",
          description: "目標單位（例如：C, F, km, mile, kg, lb）"
        }
      },
      required: ["value", "from_unit", "to_unit"]
    }
  }
};

// 2. 實作換算函數
export async function convertUnit({ value, from_unit, to_unit }) {
  const from = from_unit.toLowerCase();
  const to = to_unit.toLowerCase();

  // 溫度：攝氏 ↔ 華氏
  if ((from === "c" || from === "攝氏") && (to === "f" || to === "華氏")) {
    return { result: value * 9 / 5 + 32, unit: "F" };
  }
  if ((from === "f" || from === "華氏") && (to === "c" || to === "攝氏")) {
    return { result: (value - 32) * 5 / 9, unit: "C" };
  }

  // 距離：公里 ↔ 英里
  if ((from === "km" || from === "公里") && (to === "mile" || to === "英里")) {
    return { result: value * 0.621371, unit: "mile" };
  }
  if ((from === "mile" || from === "英里") && (to === "km" || to === "公里")) {
    return { result: value / 0.621371, unit: "km" };
  }

  // 重量：公斤 ↔ 磅
  if ((from === "kg" || from === "公斤") && (to === "lb" || to === "磅")) {
    return { result: value * 2.20462, unit: "lb" };
  }
  if ((from === "lb" || from === "磅") && (to === "kg" || to === "公斤")) {
    return { result: value / 2.20462, unit: "kg" };
  }

  // 不支援的組合回傳錯誤訊息
  return { error: `不支援從 ${from_unit} 換算到 ${to_unit} 的單位組合。` };
}