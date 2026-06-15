import type { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { z } from "zod";
import { resolveImageSource } from "../services/image-loader.js";
import { analyzeWithVision } from "../services/vision-api.js";
import { uiAnalysisPrompt } from "../prompts.js";

export function registerAnalyzeUi(server: McpServer) {
  server.tool(
    "analyze_ui",
    "Analyze a UI screenshot to identify layout structure, components, design patterns, " +
      "color scheme, typography, and provide usability observations. " +
      "Do NOT use for screenshots containing text/code to extract, error messages, or data visualizations.",
    {
      image_source: z
        .string()
        .describe("Image URL, local file path, or base64-encoded image data"),
      focus: z
        .string()
        .optional()
        .describe(
          'Specific aspect to focus on (e.g., "accessibility", "layout", "colors", "typography")'
        ),
    },
    async ({ image_source, focus }) => {
      try {
        const imageUrl = await resolveImageSource(image_source);
        const prompt = uiAnalysisPrompt(focus);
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
