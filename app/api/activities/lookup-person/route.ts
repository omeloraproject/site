import { NextResponse } from "next/server";

export async function POST() {
  return NextResponse.json(
    { error: "Activity registration has moved to Bridge. Please sign in to Bridge to continue." },
    { status: 410 }
  );
}
