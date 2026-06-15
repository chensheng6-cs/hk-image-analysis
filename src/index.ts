#!/usr/bin/env node

import "dotenv/config";
import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import { config } from "./config.js";
import { registerAnalyzeImage } from "./tools/analyze-image.js";
import { registerExtractText } from "./tools/extract-text.js";
import { registerDescribeImage } from "./tools/describe-image.js";
import { registerAnalyzeUi } from "./tools/analyze-ui.js";
import { registerAnalyzeDataViz } from "./tools/analyze-data-viz.js";
import { registerDiagnoseError } from "./tools/diagnose-error.js";

const server = new McpServer({
  name: "image-analysis",
  version: "1.0.0",
});

// 注册所有工具
registerAnalyzeImage(server);
registerExtractText(server);
registerDescribeImage(server);
registerAnalyzeUi(server);
registerAnalyzeDataViz(server);
registerDiagnoseError(server);

async function main() {
  const transport = new StdioServerTransport();
  await server.connect(transport);
  console.error(
    `[image-analysis] MCP Server 已启动 (模型: ${config.modelName}, API: ${config.apiBaseUrl})`
  );
}

main().catch((error) => {
  console.error("[image-analysis] 启动失败:", error);
  process.exit(1);
});
