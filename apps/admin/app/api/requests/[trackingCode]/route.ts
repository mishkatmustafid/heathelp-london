import { NextResponse } from "next/server";
import { findRequestByTrackingCode } from "../../../../lib/requests";

interface RouteContext {
  params: Promise<{
    trackingCode: string;
  }>;
}

export async function GET(_: Request, context: RouteContext) {
  try {
    const { trackingCode } = await context.params;
    const request = await findRequestByTrackingCode(trackingCode);

    if (!request) {
      return NextResponse.json(
        {
          ok: false,
          error: "Request not found."
        },
        { status: 404 }
      );
    }

    return NextResponse.json({
      ok: true,
      request
    });
  } catch (error) {
    return NextResponse.json(
      {
        ok: false,
        error: error instanceof Error ? error.message : "Unable to fetch request."
      },
      { status: 500 }
    );
  }
}
