import { config } from "../config.js";
import type { VisionRequestBody, VisionResponseBody } from "../types.js";

/**
 * 调用 OpenAI 兼容的视觉 API 分析图片。
 *
 * @param imageUrl - 图片 URL 或 data URI
 * @param prompt - 分析提示词
 * @returns 模型返回的分析文本
 */
export async function analyzeWithVision(
  imageUrl: string,
  prompt: string
): Promise<string> {
  const url = `${config.apiBaseUrl.replace(/\/+$/, "")}/chat/completions`;

  const body: VisionRequestBody = {
    model: config.modelName,
    max_tokens: config.maxTokens,
    messages: [
      {
        role: "user",
        content: [
          { type: "text", text: prompt },
          { type: "image_url", image_url: { url: imageUrl } },
        ],
      },
    ],
  };

  let response: Response;
  try {
    response = await fetch(url, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${config.apiKey}`,
      },
      body: JSON.stringify(body),
    });
  } catch (error) {
    throw new Error(
      `无法连接到视觉 API (${config.apiBaseUrl}): ${error instanceof Error ? error.message : String(error)}`
    );
  }

  if (!response.ok) {
    const errorText = await response.text().catch(() => "");
    let errorMessage: string;
    try {
      const errorJson = JSON.parse(errorText);
      errorMessage =
        errorJson.error?.message || errorJson.message || errorText;
    } catch {
      errorMessage = errorText || response.statusText;
    }

    if (response.status === 429) {
      throw new Error(`API 速率限制，请稍后重试: ${errorMessage}`);
    }
    if (response.status === 401) {
      throw new Error(`API 认证失败，请检查 API_KEY 配置: ${errorMessage}`);
    }
    throw new Error(
      `API 请求失败 (${response.status} ${response.statusText}): ${errorMessage}`
    );
  }

  const data = (await response.json()) as VisionResponseBody;

  if (data.error) {
    throw new Error(`API 返回错误: ${data.error.message}`);
  }

  const content = data.choices?.[0]?.message?.content;
  if (!content) {
    return "模型未返回分析结果。";
  }

  return content;
}
