/** OpenAI 兼容 API 视觉请求中的内容块 */
export interface TextContent {
  type: "text";
  text: string;
}

export interface ImageUrlContent {
  type: "image_url";
  image_url: {
    url: string;
  };
}

export type MessageContent = TextContent | ImageUrlContent;

/** OpenAI 兼容 API 请求体 */
export interface VisionRequestBody {
  model: string;
  max_tokens: number;
  messages: [
    {
      role: "user";
      content: MessageContent[];
    }
  ];
}

/** OpenAI 兼容 API 响应体 */
export interface VisionResponseBody {
  choices: Array<{
    message: {
      content: string | null;
    };
  }>;
  error?: {
    message: string;
    type: string;
    code: string | null;
  };
}

/** 工具 handler 统一返回格式 */
export interface ToolResult {
  content: Array<{ type: "text"; text: string }>;
  isError?: boolean;
}
