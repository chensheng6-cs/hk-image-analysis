import fs from "node:fs";
import path from "node:path";
import { config } from "../config.js";

/** 支持的图片扩展名 → MIME 类型映射 */
const MIME_MAP: Record<string, string> = {
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".gif": "image/gif",
  ".webp": "image/webp",
};

const SUPPORTED_EXTENSIONS = new Set(Object.keys(MIME_MAP));

/**
 * 将用户输入的图片来源解析为可直接传给 API 的图片 URL 或 data URI。
 *
 * 自动检测三种输入：
 *   - URL（http:// 或 https:// 开头）→ 直接返回
 *   - data URI（data:image/ 开头）→ 直接返回
 *   - 本地文件路径 → 读取文件并转为 base64 data URI
 *   - 纯 base64 字符串 → 包装为 data:image/png;base64,...
 */
export async function resolveImageSource(input: string): Promise<string> {
  const trimmed = input.trim();

  // 1. URL
  if (trimmed.startsWith("http://") || trimmed.startsWith("https://")) {
    return trimmed;
  }

  // 2. 已有的 data URI
  if (trimmed.startsWith("data:image/")) {
    return trimmed;
  }

  // 3. 本地文件路径
  if (isFilePath(trimmed)) {
    return resolveFilePath(trimmed);
  }

  // 4. 纯 base64 字符串
  if (isBase64(trimmed)) {
    const mediaType = detectMediaTypeFromBase64(trimmed);
    return `data:${mediaType};base64,${trimmed}`;
  }

  throw new Error(
    "无法识别的图片来源。请提供有效的 URL、本地文件路径或 base64 编码字符串。"
  );
}

/** 判断是否可能是文件路径 */
function isFilePath(input: string): boolean {
  // Windows 绝对路径（C:\, D:\ 等）或相对路径
  if (/^[A-Za-z]:[\\/]/.test(input)) return true;
  if (input.startsWith("./") || input.startsWith("../")) return true;
  if (input.startsWith("~") || input.startsWith("/")) return true;
  // 如果文件实际存在，也视为文件路径
  try {
    return fs.existsSync(input);
  } catch {
    return false;
  }
}

/** 判断是否看起来像 base64 编码 */
function isBase64(input: string): boolean {
  // base64 字符集：A-Z, a-z, 0-9, +, /, =，且长度较长
  return /^[A-Za-z0-9+/]+=*$/.test(input) && input.length > 100;
}

/** 从 base64 头部字节推测 MIME 类型 */
function detectMediaTypeFromBase64(base64: string): string {
  // 取前几个字符解码来判断文件头
  const header = base64.substring(0, 20);
  if (header.startsWith("iVBOR")) return "image/png";
  if (header.startsWith("/9j/")) return "image/jpeg";
  if (header.startsWith("R0lGOD")) return "image/gif";
  if (header.startsWith("UklGR")) return "image/webp";
  return "image/png"; // 默认 png
}

/** 读取本地文件并转为 data URI */
function resolveFilePath(filePath: string): string {
  // 解析 ~ 为用户主目录
  const resolved = filePath.startsWith("~")
    ? path.join(process.env.USERPROFILE || process.env.HOME || "~", filePath.slice(1))
    : path.resolve(filePath);

  if (!fs.existsSync(resolved)) {
    throw new Error(`图片文件不存在: ${resolved}`);
  }

  const ext = path.extname(resolved).toLowerCase();
  if (!SUPPORTED_EXTENSIONS.has(ext)) {
    throw new Error(
      `不支持的图片格式: ${ext}。支持的格式: ${[...SUPPORTED_EXTENSIONS].join(", ")}`
    );
  }

  const stat = fs.statSync(resolved);
  const sizeMb = stat.size / (1024 * 1024);
  if (sizeMb > config.maxImageSizeMb) {
    throw new Error(
      `图片文件过大: ${sizeMb.toFixed(1)}MB，最大允许 ${config.maxImageSizeMb}MB`
    );
  }

  const buffer = fs.readFileSync(resolved);
  const base64 = buffer.toString("base64");
  const mediaType = MIME_MAP[ext];

  return `data:${mediaType};base64,${base64}`;
}
