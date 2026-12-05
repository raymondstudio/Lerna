import { NextResponse } from "next/server";
import { authorizeActiveUserApi } from "@/lib/auth/require-active-user-api";
import { readBoundedJson } from "@/lib/http/bounded-json";
import { recordResponseCacheFeedback } from "@/lib/repositories/response-cache";
import { OperationError } from "@/lib/repositories/operations";

const NO_STORE = { "Cache-Control": "private, no-store" };
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

export async function POST(request: Request) {
  const auth = await authorizeActiveUserApi();
  if (!auth.ok) return auth.response;

  try {
    const input: unknown = await readBoundedJson(request, 2_000);
    if (!input || typeof input !== "object" || Array.isArray(input)) {
      return NextResponse.json({ success: false, error: "Invalid feedback." }, { status: 400, headers: NO_STORE });
    }

    const body = input as Record<string, unknown>;
    if (typeof body.cacheId !== "string" || !UUID.test(body.cacheId) ||
      (body.rating !== -1 && body.rating !== 1)) {
      return NextResponse.json({ success: false, error: "Invalid feedback." }, { status: 400, headers: NO_STORE });
    }

    const recorded = await recordResponseCacheFeedback({
      cacheId: body.cacheId,
      userId: auth.user.id,
      rating: body.rating,
    });
    if (!recorded) {
      return NextResponse.json({ success: false, error: "Cache answer not found." }, { status: 404, headers: NO_STORE });
    }

    return NextResponse.json({ success: true }, { headers: NO_STORE });
  } catch (error) {
    console.error("[api:response-cache:feedback] POST failed", error);
    return NextResponse.json(
      {
        success: false,
        error: error instanceof OperationError && error.status < 500
          ? "Invalid feedback."
          : "Feedback could not be saved.",
      },
      { status: error instanceof OperationError ? error.status : 503, headers: NO_STORE }
    );
  }
}
