import { NextResponse } from "next/server";
import {
  getMockMatches,
  getTodaysWorldCupMatches,
  hasFootballApiCredentials
} from "@/lib/fixturesApi";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const date = searchParams.get("date") ?? new Date().toISOString().slice(0, 10);
  const isDevelopment = process.env.NODE_ENV !== "production";

  try {
    const matches = await getTodaysWorldCupMatches(date);

    return NextResponse.json({
      matches,
      source: hasFootballApiCredentials() ? "live" : "mock"
    });
  } catch (error) {
    if (isDevelopment) {
      return NextResponse.json(
        {
          matches: getMockMatches(),
          source: "mock",
          error:
            error instanceof Error
              ? error.message
              : "Unable to retrieve live fixtures. Showing mock matches."
        },
        { status: 200 }
      );
    }

    return NextResponse.json(
      {
        matches: [],
        source: "live",
        error:
          error instanceof Error
            ? error.message
            : "Unable to retrieve World Cup matches."
      },
      { status: 502 }
    );
  }
}
