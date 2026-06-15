import type { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { z } from "zod";
import { resolveImageSource } from "../services/image-loader.js";
import { analyzeWithVision } from "../services/vision-api.js";
import { dataVizPrompt } from "../prompts.js";

export function registerAnalyzeDataViz(server: McpServer) {
  server.tool(
    "analyze_data_visualization",
    "Analyze data visualizations, charts, graphs, and dashboards to extract insights and trends. " +
      "Use this tool ONLY when the user has a data visualization image and wants to understand the data patterns or metrics. " +
      "Do NOT use for UI mockups, error messages, or technical architecture diagrams.",
    {
      image_source: z
        .string()
        .describe("Image URL, local file path, or base64-encoded image data"),
      analysis_focus: z
        .enum(["trends", "anomalies", "comparisons", "all"])
        .optional()
        .describe('What to focus the analysis on (default: "all")'),
    },
    async ({ image_source, analysis_focus }) => {
      try {
        const imageUrl = await resolveImageSource(image_source);
        const prompt = dataVizPrompt(analysis_focus);
        const result = await analyzeWithVision(imageUrl, prompt);
        return { content: [{ type: "text", text: result }] };
      } catch (error) {
        return {
          content: [
            {
              type: "text",
              text: `Error: ${error instanceof Error ? error.message : String(error)}`,
            },
          ],
          isError: true,
        };
      }
    }
  );
}
