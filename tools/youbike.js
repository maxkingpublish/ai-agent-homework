export const youbikeTool = {
  type: "function",
  function: {
    name: "get_youbike_by_area",
    description: "查詢台北市指定行政區的 YouBike 站點與車輛資訊",
    parameters: {
      type: "object",
      properties: {
        area: {
          type: "string",
          description: "台北市行政區名稱，例如：大安區、信義區、中正區"
        }
      },
      required: ["area"]
    }
  }
};

export async function getYoubikeByArea({ area }) {
  const YOUBIKE_API = "https://tcgbusfs.blob.core.windows.net/dotapp/youbike/v2/youbike_immediate.json";
  
  try {
    const res = await fetch(YOUBIKE_API);
    const data = await res.json();
    
    const results = data
      .filter((s) => s.sarea === area && s.act === "1" && s.available_rent_bikes > 0)
      .map((s) => ({
        name: s.sna.replace(/^YouBike2\.0_/, ""), // 拿掉前綴讓名字乾淨點
        address: s.ar,
        available_rent: s.available_rent_bikes,
        available_return: s.available_return_bikes,
      }))
      .sort((a, b) => b.available_rent - a.available_rent) // 照可借數量由多到少排序
      .slice(0, 5); // 為了不讓 token 爆掉，只回傳最多車的前 5 站
      
    if (results.length === 0) {
      return { message: `在 ${area} 找不到可借車的 YouBike 站點，或該區名稱錯誤（請輸入如「大安區」）。` };
    }
    
    return results;
  } catch (error) {
    return { error: "無法取得 YouBike 資料" };
  }
}