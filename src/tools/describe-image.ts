import type { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { z } from "zod";
import { resolveImageSource } from "../services/image-loader.js";
import { analyzeWithVision } from "../services/vision-api.js";
import { describePrompt } from "../prompts.js";

export function registerDescribeImage(server: McpServer) {
  server.tool(
    "describe_image",
    "Generate a natural language description of an image. " +
      "Useful for accessibility, understanding image content, or getting an overview of what's in the image.",
    {
      image_source: z
        .string()
        .describe("Image URL, local file path, or base64-encoded image data"),
      detail_level: z
        .enum(["brief", "detailed", "comprehensive"])
        .optional()
        .describe(
          'Level of detail in the description (default: "detailed")'
        ),
    },
    async ({ image_source, detail_level }) => {
      try {
        const imageUrl = await resolveImageSource(image_source);
        const prompt = describePrompt(detail_level);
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
