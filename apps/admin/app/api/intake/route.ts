import { NextResponse } from "next/server";
import { createIntakeRequest, intakeRequestSchema } from "../../../lib/requests";

export async function POST(request: Request) {
  try {
    const payload = await request.json();
    const parsed = intakeRequestSchema.safeParse(payload);

    if (!parsed.success) {
      return NextResponse.json(
        {
          ok: false,
          error: "Invalid request payload.",
          details: parsed.error.flatten()
        },
        { status: 400 }
      );
    }

    const created = await createIntakeRequest(parsed.data);
    return NextResponse.json({
      ok: true,
      trackingCode: created.trackingCode,
      status: created.status,
      requestId: created.id
    });
  } catch (error) {
    return NextResponse.json(
      {
        ok: false,
        error: error instanceof Error ? error.message : "Unable to create request."
      },
      { status: 500 }
    );
  }
}
