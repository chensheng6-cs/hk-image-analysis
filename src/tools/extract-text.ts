import type { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { z } from "zod";
import { resolveImageSource } from "../services/image-loader.js";
import { analyzeWithVision } from "../services/vision-api.js";
import { ocrPrompt } from "../prompts.js";

export function registerExtractText(server: McpServer) {
  server.tool(
    "extract_text_from_screenshot",
    "Extract and recognize text from an image using OCR. " +
      "Supports screenshots containing code, terminal output, documents, or any text content. " +
      "Preserves original layout and formatting.",
    {
      image_source: z
        .string()
        .describe("Image URL, local file path, or base64-encoded image data"),
      programming_language: z
        .string()
        .optional()
        .describe(
          "If the image contains code, specify the programming language for better extraction (e.g., 'python', 'javascript')"
        ),
    },
    async ({ image_source, programming_language }) => {
      try {
        const imageUrl = await resolveImageSource(image_source);
        const prompt = ocrPrompt(programming_language);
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
