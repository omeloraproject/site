import { NextResponse } from "next/server";
import { FUNDRAISE_URL } from "@/lib/fundraise";

export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  if (
    request.headers.get("origin") !==
    new URL(request.url).origin
  ) {
    return NextResponse.json(
      { error: "Invalid request." },
      { status: 403 }
    );
  }

  try {
    const body = await request.json();

    if (
      typeof body?.token !== "string" ||
      !/^[A-Za-z0-9_-]{43}$/.test(body.token)
    ) {
      return NextResponse.json(
        { error: "Invalid registration." },
        { status: 400 }
      );
    }

    const response = await fetch(
      `${FUNDRAISE_URL}/api/registration-resend`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ token: body.token }),
        cache: "no-store",
        signal: AbortSignal.timeout(15000),
      }
    );

    return NextResponse.json(await response.json(), {
      status: response.status,
      headers: { "Cache-Control": "no-store" },
    });
  } catch {
    return NextResponse.json(
      { error: "Couldn't resend your code. Please try again." },
      { status: 502 }
    );
  }
}
