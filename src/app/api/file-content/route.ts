import { NextResponse } from "next/server";

export async function GET() {
  try {
    const { readFileSync } = await import("fs");
    const { join } = await import("path");
    const filePath = join(process.cwd(), "src", "app", "page.tsx");
    const content = readFileSync(filePath, "utf-8");
    return NextResponse.json({ content });
  } catch {
    return NextResponse.json(
      { error: "File system not available in this environment" },
      { status: 501 }
    );
  }
}
