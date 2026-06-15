/**
 * 预设 prompt 模板，集中管理便于调优。
 * 每个函数返回组装好的完整 prompt。
 */

/** 通用图片分析（不使用，由用户自定义 prompt） */
// analyze_image 工具直接使用用户传入的 prompt

/** OCR 文字提取 */
export function ocrPrompt(programmingLanguage?: string): string {
  let prompt =
    "Extract and recognize all visible text from this image using OCR. " +
    "Preserve the original layout, formatting, and indentation as much as possible. " +
    "If the text appears to be code, maintain proper code formatting.";

  if (programmingLanguage) {
    prompt += ` The text appears to be ${programmingLanguage} code.`;
  }

  return prompt;
}

/** 图片描述 */
export function describePrompt(detailLevel?: string): string {
  const levelMap: Record<string, string> = {
    brief: "a brief (2-3 sentences)",
    detailed: "a detailed",
    comprehensive: "a comprehensive and thorough",
  };
  const level = levelMap[detailLevel || "detailed"] || "a detailed";

  return (
    `Provide ${level} natural language description of this image, ` +
    "as if describing it to someone who cannot see it. " +
    "Include details about objects, people, colors, composition, setting, and any text visible."
  );
}

/** UI 界面分析 */
export function uiAnalysisPrompt(focus?: string): string {
  let prompt =
    "Analyze this UI screenshot. " +
    "Describe the layout structure, main components, design patterns, color scheme, typography, " +
    "navigation elements, and provide usability observations. " +
    "If this appears to be a website or app, identify the likely purpose and key interactive elements.";

  if (focus) {
    prompt += ` Pay special attention to: ${focus}.`;
  }

  return prompt;
}

/** 数据可视化分析 */
export function dataVizPrompt(analysisFocus?: string): string {
  let prompt =
    "Analyze this data visualization, chart, or graph. " +
    "Identify the chart type, describe the axes, legend, and title. " +
    "Extract key data points, trends, and insights the visualization conveys.";

  const focusMap: Record<string, string> = {
    trends: " Focus on identifying trends and patterns in the data.",
    anomalies: " Focus on finding anomalies or outliers in the data.",
    comparisons: " Focus on comparing different data series or categories.",
    all: "",
  };

  prompt += focusMap[analysisFocus || "all"] || "";

  return prompt;
}

/** 错误截图诊断 */
export function errorDiagnosisPrompt(context?: string): string {
  let prompt =
    "Analyze this error screenshot. " +
    "Identify the error message, error type, stack trace (if visible), and the application or system involved. " +
    "Suggest possible causes and actionable solutions to fix the error.";

  if (context) {
    prompt += ` Context: ${context}.`;
  }

  return prompt;
}
