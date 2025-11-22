
import { GoogleGenAI } from "@google/genai";

const API_KEY = process.env.API_KEY;

if (!API_KEY) {
  // In a real app, you'd handle this more gracefully.
  // For this example, we'll proceed, and the UI will show an error if the key is missing.
  console.warn("API_KEY environment variable not set.");
}

const ai = new GoogleGenAI({ apiKey: API_KEY! });
const model = "gemini-2.5-flash";

const systemInstruction = `You are a helpful AI assistant providing general, non-medical health information for parents in Vietnamese.
Your tone should be reassuring and informative. 
You are not a medical professional. 
IMPORTANT: ALWAYS end your response with a clear disclaimer in Vietnamese: 
'Lưu ý: Thông tin này chỉ mang tính chất tham khảo và không thể thay thế cho tư vấn y tế chuyên nghiệp. Luôn tham khảo ý kiến bác sĩ hoặc chuyên gia y tế cho bất kỳ vấn đề sức khỏe nào.'`;

export const getHealthAdvice = async (prompt: string): Promise<string> => {
  if (!API_KEY) {
    return "Lỗi: API Key chưa được cấu hình. Vui lòng thiết lập biến môi trường API_KEY.";
  }
  try {
    const response = await ai.models.generateContent({
        model: model,
        contents: prompt,
        config: {
            systemInstruction: systemInstruction,
            temperature: 0.7,
        }
    });

    return response.text;
  } catch (error) {
    console.error("Error calling Gemini API:", error);
    if (error instanceof Error) {
        return `Đã có lỗi xảy ra khi kết nối đến AI Assistant: ${error.message}`;
    }
    return "Đã có lỗi xảy ra khi kết nối đến AI Assistant.";
  }
};
