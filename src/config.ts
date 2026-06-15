import "dotenv/config";

export const config = Object.freeze({
  /** OpenAI 兼容 API 基础地址 */
  apiBaseUrl: process.env.API_BASE_URL || "https://api.openai.com/v1",

  /** API 密钥（必填） */
  apiKey: (() => {
    const key = process.env.API_KEY;
    if (!key) {
      throw new Error(
        "环境变量 API_KEY 未设置。请在 .env 文件或 Claude Desktop 配置中设置 API_KEY。"
      );
    }
    return key;
  })(),

  /** 视觉模型名称 */
  modelName: process.env.MODEL_NAME || "gpt-4o",

  /** 最大返回 token 数 */
  maxTokens: parseInt(process.env.MAX_TOKENS || "4096", 10),

  /** 图片大小限制（MB） */
  maxImageSizeMb: parseInt(process.env.MAX_IMAGE_SIZE_MB || "20", 10),
});
