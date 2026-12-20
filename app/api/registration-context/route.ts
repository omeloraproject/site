import { NextResponse } from "next/server";
import { FUNDRAISE_URL } from "@/lib/fundraise";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  const params = new URL(request.url).searchParams;
  const slug = params.get("slug") ?? "";
  const code = params.get("code") ?? "";

  if (!/^[a-zA-Z0-9-]{1,200}$/.test(slug)) {
    return NextResponse.json(
      { error: "Invalid project." },
      { status: 400 }
    );
  }

  const query = new URLSearchParams({ slug, code });

  try {
    const response = await fetch(
      `${FUNDRAISE_URL}/api/registration-context?${query}`,
      {
        cache: "no-store",
        signal: AbortSignal.timeout(10000),
      }
    );

    return NextResponse.json(await response.json(), {
      status: response.status,
      headers: { "Cache-Control": "no-store" },
    });
  } catch {
    return NextResponse.json(
      { error: "Registration is temporarily unavailable." },
      { status: 502 }
    );
  }
}
