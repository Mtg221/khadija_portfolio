import fs from "fs/promises";
import path from "path";
import type { ContactMessage, PortfolioData } from "@/types/portfolio";

const DATA_DIR = path.join(process.cwd(), "data");
const PORTFOLIO_FILE = path.join(DATA_DIR, "portfolio.json");
const MESSAGES_FILE = path.join(DATA_DIR, "messages.json");

export async function readPortfolioData(): Promise<PortfolioData> {
  const raw = await fs.readFile(PORTFOLIO_FILE, "utf8");
  return JSON.parse(raw) as PortfolioData;
}

export async function writePortfolioData(data: PortfolioData): Promise<void> {
  await fs.mkdir(DATA_DIR, { recursive: true });
  const tempPath = `${PORTFOLIO_FILE}.tmp`;
  await fs.writeFile(tempPath, JSON.stringify(data, null, 2), "utf8");
  await fs.rename(tempPath, PORTFOLIO_FILE);
}

export async function readMessages(): Promise<ContactMessage[]> {
  try {
    const raw = await fs.readFile(MESSAGES_FILE, "utf8");
    return JSON.parse(raw) as ContactMessage[];
  } catch {
    return [];
  }
}

export async function writeMessages(messages: ContactMessage[]): Promise<void> {
  await fs.mkdir(DATA_DIR, { recursive: true });
  const tempPath = `${MESSAGES_FILE}.tmp`;
  await fs.writeFile(tempPath, JSON.stringify(messages, null, 2), "utf8");
  await fs.rename(tempPath, MESSAGES_FILE);
}
