import { NextRequest, NextResponse } from "next/server";
import { DailyRecordController } from "@/controllers/dailyRecordController";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const journalText = typeof body.journalText === "string" ? body.journalText : "";
    const moodLabel = typeof body.moodLabel === "string" ? body.moodLabel : undefined;
    const moodNote = typeof body.moodNote === "string" ? body.moodNote : undefined;
    const userContext = body.userContext || null;

    if (!journalText.trim()) {
      return NextResponse.json(
        { error: "Teks jurnal tidak boleh kosong" },
        { status: 400 }
      );
    }

    const result = await DailyRecordController.handleValidationOnServer(
      journalText,
      moodLabel,
      moodNote,
      userContext
    );

    return NextResponse.json(result);
  } catch {
    return NextResponse.json(
      { error: "Terjadi kesalahan saat memproses validasi AI" },
      { status: 500 }
    );
  }
}
