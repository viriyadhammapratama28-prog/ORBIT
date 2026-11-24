import { NextRequest, NextResponse } from "next/server";
import { MajorController } from "@/controllers/majorController";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const answers = body.answers as Record<string, string>;

    if (!answers || typeof answers !== "object") {
      return NextResponse.json(
        { error: "Jawaban kuesioner tidak valid" },
        { status: 400 }
      );
    }

    const result = await MajorController.analyzeMajorMatchOnServer(answers);
    return NextResponse.json(result);
  } catch {
    return NextResponse.json(
      { error: "Terjadi kesalahan saat menganalisis kecocokan jurusan" },
      { status: 500 }
    );
  }
}
