import { NextResponse } from "next/server";
import { FUNDRAISE_URL } from "@/lib/fundraise";

export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  const origin = request.headers.get("origin");

  if (!origin || origin !== new URL(request.url).origin) {
    return NextResponse.json(
      { error: "Invalid registration request." },
      { status: 403 }
    );
  }

  try {
    const body = await request.text();

    if (body.length > 16000) {
      return NextResponse.json(
        { error: "Registration is too large." },
        { status: 413 }
      );
    }

    const response = await fetch(
      `${FUNDRAISE_URL}/api/sign-up`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body,
        cache: "no-store",
        signal: AbortSignal.timeout(30000),
      }
    );

    return NextResponse.json(await response.json(), {
      status: response.status,
      headers: { "Cache-Control": "no-store" },
    });
  } catch {
    return NextResponse.json(
      { error: "Registration is temporarily unavailable. Please try again." },
      { status: 502 }
    );
  }
}
