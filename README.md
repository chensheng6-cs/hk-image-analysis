# Image Analysis MCP Server

基于 MCP (Model Context Protocol) 的图片分析服务器，调用 OpenAI 兼容的视觉 API 提供图片分析能力。

## 功能

提供 6 个图片分析工具：

| 工具 | 说明 |
|---|---|
| `analyze_image` | 通用图片分析（自定义 prompt） |
| `extract_text_from_screenshot` | OCR 文字提取 |
| `describe_image` | 图片自然语言描述 |
| `analyze_ui` | UI 界面分析 |
| `analyze_data_visualization` | 数据可视化分析 |
| `diagnose_error_screenshot` | 错误截图诊断 |

## 快速开始

### 1. 安装依赖

```bash
npm install
```

### 2. 配置环境变量

复制 `.env.example` 为 `.env` 并填写：

```bash
cp .env.example .env
```

必须设置 `API_KEY`，其他可选用默认值。

### 3. 构建

```bash
npm run build
```

### 4. 配置到 Claude Desktop

编辑 Claude Desktop 配置文件（Windows: `%APPDATA%\Claude\claude_desktop_config.json`）：

```json
{
  "mcpServers": {
    "image-analysis": {
      "command": "node",
      "args": ["F:\\file-do\\mcp-server-dev\\image-analysis\\dist\\index.js"],
      "env": {
        "API_KEY": "你的API密钥",
        "API_BASE_URL": "https://api.openai.com/v1",
        "MODEL_NAME": "gpt-4o"
      }
    }
  }
}
```

## 支持的图片来源

所有工具的 `image_source` 参数支持三种格式：

- **URL**: `https://example.com/image.png`
- **本地文件路径**: `C:\Users\pictures\screenshot.png` 或 `./image.jpg`
- **Base64 字符串**: `iVBORw0KGgo...`

支持的图片格式：PNG、JPEG、GIF、WebP

## 环境变量

| 变量 | 必填 | 默认值 | 说明 |
|---|---|---|---|
| `API_KEY` | **是** | — | API 密钥 |
| `API_BASE_URL` | 否 | `https://api.openai.com/v1` | API 基础地址 |
| `MODEL_NAME` | 否 | `gpt-4o` | 视觉模型名称 |
| `MAX_TOKENS` | 否 | `4096` | 最大返回 token |
| `MAX_IMAGE_SIZE_MB` | 否 | `20` | 图片大小限制(MB) |

## 开发

```bash
# 开发模式运行
npm run dev

# 构建
npm run build

# MCP Inspector 测试
npx @modelcontextprotocol/inspector npx tsx src/index.ts
```

## 兼容的 API 服务

通过配置 `API_BASE_URL` 和 `MODEL_NAME`，支持任何 OpenAI 兼容接口：

- OpenAI (`gpt-4o`)
- DeepSeek
- 通义千问 (Qwen-VL)
- 本地部署的 vLLM / Ollama
- 其他兼容 `/v1/chat/completions` 的服务
