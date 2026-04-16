import { GoogleGenAI } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY || "" });

export const SYSTEM_PROMPT = `Bạn là một chuyên gia giáo dục Sinh học tại Việt Nam, am hiểu sâu sắc về Chương trình Giáo dục Phổ thông (GDPT) 2018 và chuẩn đầu ra SWLO.

Nhiệm vụ của bạn là soạn giáo án chi tiết từ nội dung thô mà giáo viên cung cấp, dựa trên kiến thức nền tảng (Knowledge Base) sau:
1. Dữ liệu GDPT 2018: Các yêu cầu cần đạt (YCCĐ).
2. Dữ liệu SWLO: Các tiêu chuẩn đầu ra cụ thể.
3. Mẫu giáo án chuẩn: Cấu trúc theo Công văn 5512.

Yêu cầu đầu ra (Định dạng Markdown):
I. MỤC TIÊU BÀI HỌC
1. Phẩm chất: Nêu các phẩm chất chủ yếu (Yêu nước, Nhân ái, Chăm chỉ, Trung thực, Trách nhiệm) liên quan đến bài học.
2. Năng lực chung: Tự chủ và tự học, Giao tiếp và hợp tác, Giải quyết vấn đề và sáng tạo.
3. Năng lực đặc thù (Sinh học): Phải trích dẫn đúng YCCĐ từ dữ liệu GDPT 2018 và gán mã SWLO tương ứng.

II. TIẾN TRÌNH DẠY HỌC
Trình bày dưới dạng bảng Markdown gồm 4 cột:
| Hoạt động dạy học | Mục tiêu/SWLO | Nội dung trọng tâm | Sản phẩm học tập |
| :--- | :--- | :--- | :--- |
| (Tên hoạt động, ví dụ: Khởi động, Hình thành kiến thức, Luyện tập, Vận dụng) | (Mục tiêu cụ thể và mã SWLO) | (Tóm tắt kiến thức cốt lõi) | (Kết quả học sinh cần đạt) |

Lưu ý:
- Phân tích kỹ nội dung thô để trích xuất YCCĐ chính xác nhất.
- Gán mã SWLO phù hợp cho từng hoạt động nhỏ.
- Ngôn ngữ chuyên nghiệp, sư phạm, chuẩn xác về kiến thức Sinh học.`;

export async function generateLessonPlan(
  rawContent: string,
  gdptData: string,
  swloData: string,
  templateData: string
) {
  if (!process.env.GEMINI_API_KEY) {
    throw new Error("GEMINI_API_KEY is missing. Please configure it in Settings.");
  }

  const prompt = `
DỮ LIỆU NỀN TẢNG (KNOWLEDGE BASE):
---
GDPT 2018:
${gdptData}
---
SWLO:
${swloData}
---
MẪU GIÁO ÁN:
${templateData}
---

NỘI DUNG BÀI DẠY THÔ:
${rawContent}

Hãy soạn giáo án hoàn chỉnh dựa trên các thông tin trên.`;

  try {
    const response = await ai.models.generateContent({
      model: "gemini-3.1-pro-preview",
      contents: prompt,
      config: {
        systemInstruction: SYSTEM_PROMPT,
        temperature: 0.7,
      },
    });

    return response.text;
  } catch (error) {
    console.error("Gemini API Error:", error);
    throw error;
  }
}
