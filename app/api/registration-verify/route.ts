import { NextResponse } from "next/server";
import { FUNDRAISE_URL } from "@/lib/fundraise";

export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  const origin = request.headers.get("origin");

  if (!origin || origin !== new URL(request.url).origin) {
    return NextResponse.json(
      { error: "Invalid verification request." },
      { status: 403 }
    );
  }

  try {
    const body = await request.json();

    if (
      typeof body?.email !== "string" ||
      body.email.length > 200 ||
      typeof body?.code !== "string" ||
      !/^[0-9]{6}$/.test(body.code) ||
      typeof body?.next !== "string" ||
      !body.next.startsWith("/register/finish?t=") ||
      !/^[A-Za-z0-9_-]{43}$/.test(
        body.next.slice("/register/finish?t=".length)
      )
    ) {
      return NextResponse.json(
        { error: "Invalid verification details." },
        { status: 400 }
      );
    }

    const response = await fetch(
      `${FUNDRAISE_URL}/api/code`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: body.email,
          code: body.code,
          next: body.next,
        }),
        cache: "no-store",
        signal: AbortSignal.timeout(15000),
      }
    );

    const result = await response.json();

    if (!response.ok) {
      return NextResponse.json(
        { error: result.error ?? "Couldn't verify your code." },
        { status: response.status }
      );
    }

    if (
      typeof result.path !== "string" ||
      !result.path.startsWith("/api/auth/callback/email?")
    ) {
      throw new Error("Invalid authentication destination");
    }

    return NextResponse.json(
      { path: result.path },
      { headers: { "Cache-Control": "no-store" } }
    );
  } catch {
    return NextResponse.json(
      { error: "Couldn't verify your code. Please try again." },
      { status: 502 }
    );
  }
}
