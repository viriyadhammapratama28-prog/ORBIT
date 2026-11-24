import { NextRequest, NextResponse } from "next/server";
import { ChatController } from "@/controllers/chatController";
import { ChatMode } from "@/models/ChatModel";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const message = typeof body.message === "string" ? body.message : "";
    const mode: ChatMode = body.mode === "major" ? "major" : "mental";
    const userContext = body.userContext || null;

    if (!message.trim()) {
      return NextResponse.json(
        { error: "Pesan tidak boleh kosong" },
        { status: 400 }
      );
    }

    const result = await ChatController.handleChatOnServer(message, mode, userContext);
    return NextResponse.json(result);
  } catch {
    return NextResponse.json(
      { error: "Terjadi kesalahan saat memproses permintaan AI" },
      { status: 500 }
    );
  }
}
