import type { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { z } from "zod";
import { resolveImageSource } from "../services/image-loader.js";
import { analyzeWithVision } from "../services/vision-api.js";

export function registerAnalyzeImage(server: McpServer) {
  server.tool(
    "analyze_image",
    "Analyze an image using a vision model with a custom prompt. " +
      "Supports image URL, local file path, or base64-encoded image data as input. " +
      "Use this for any image analysis task not covered by the specialized tools.",
    {
      image_source: z
        .string()
        .describe("Image URL, local file path, or base64-encoded image data"),
      prompt: z
        .string()
        .describe("The analysis prompt describing what to analyze in the image"),
    },
    async ({ image_source, prompt }) => {
      try {
        const imageUrl = await resolveImageSource(image_source);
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
