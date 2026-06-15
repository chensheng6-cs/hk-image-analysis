import type { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { z } from "zod";
import { resolveImageSource } from "../services/image-loader.js";
import { analyzeWithVision } from "../services/vision-api.js";
import { errorDiagnosisPrompt } from "../prompts.js";

export function registerDiagnoseError(server: McpServer) {
  server.tool(
    "diagnose_error_screenshot",
    "Analyze an error screenshot to identify error messages, stack traces, and suggest possible causes and solutions. " +
      "Use this tool ONLY when the user has an error screenshot and needs help understanding or fixing it.",
    {
      image_source: z
        .string()
        .describe("Image URL, local file path, or base64-encoded image data"),
      context: z
        .string()
        .optional()
        .describe(
          "Additional context about when/how the error occurred (e.g., 'during npm install', 'after deployment')"
        ),
    },
    async ({ image_source, context }) => {
      try {
        const imageUrl = await resolveImageSource(image_source);
        const prompt = errorDiagnosisPrompt(context);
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
