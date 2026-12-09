/**
 * GET  /api/admin/response-cache         — cache health & top-hit analytics
 * DELETE /api/admin/response-cache       — flush the entire cache (admin only)
 * DELETE /api/admin/response-cache?id=… — evict a single entry by UUID
 */

import { NextRequest, NextResponse } from "next/server";
import { authorizeAdminApi } from "@/lib/auth/require-admin-api";
import {
  deleteResponseCacheEntry,
  getResponseCacheAnalytics,
  updateResponseCacheAnswer,
  type CacheAnswerStatus,
} from "@/lib/repositories/response-cache";
import { readBoundedJson } from "@/lib/http/bounded-json";
import { OperationError } from "@/lib/repositories/operations";

export const dynamic = "force-dynamic";

const NO_STORE = { "Cache-Control": "private, no-store" };

// ---------------------------------------------------------------------------
// GET — cache analytics
// ---------------------------------------------------------------------------
export async function GET() {
  const auth = await authorizeAdminApi();
  if (!auth.ok) return auth.response;

  try {
    const data = await getResponseCacheAnalytics();

    return NextResponse.json(
      { success: true, data },
      { headers: NO_STORE }
    );
  } catch (err) {
    console.error("[api:admin:response-cache] GET failed", err);
    return NextResponse.json(
      { success: false, error: "Cache analytics could not be loaded." },
      { status: 503, headers: NO_STORE }
    );
  }
}

// ---------------------------------------------------------------------------
// PATCH — update status, expiry, or versioned answer text
// ---------------------------------------------------------------------------
export async function PATCH(req: NextRequest) {
  const auth = await authorizeAdminApi({ requireMfa: true });
  if (!auth.ok) return auth.response;

  try {
    const input: unknown = await readBoundedJson(req, 60_000);
    if (!input || typeof input !== "object" || Array.isArray(input)) {
      return NextResponse.json({ success: false, error: "Invalid request." }, { status: 400, headers: NO_STORE });
    }

    const body = input as Record<string, unknown>;
    const uuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
    const statuses: CacheAnswerStatus[] = ["pending_verification", "verified", "disabled", "expired"];
    if (typeof body.cacheId !== "string" || !uuid.test(body.cacheId) ||
      typeof body.status !== "string" || !statuses.includes(body.status as CacheAnswerStatus)) {
      return NextResponse.json({ success: false, error: "Invalid cache entry or status." }, { status: 400, headers: NO_STORE });
    }

    if (body.answerText !== undefined &&
      (typeof body.answerText !== "string" || !body.answerText.trim() || body.answerText.length > 50_000)) {
      return NextResponse.json({ success: false, error: "Answer text must be between 1 and 50,000 characters." }, { status: 400, headers: NO_STORE });
    }

    let expiresAt: string | null | undefined;
    if (body.expiresAt !== undefined) {
      if (body.expiresAt === null) {
        expiresAt = null;
      } else if (typeof body.expiresAt === "string" && Number.isFinite(Date.parse(body.expiresAt))) {
        expiresAt = new Date(body.expiresAt).toISOString();
      } else {
        return NextResponse.json({ success: false, error: "Expiry must be a valid timestamp or null." }, { status: 400, headers: NO_STORE });
      }
    }

    const updated = await updateResponseCacheAnswer({
      cacheId: body.cacheId,
      status: body.status as CacheAnswerStatus,
      ...(typeof body.answerText === "string" ? { answerText: body.answerText } : {}),
      ...(expiresAt !== undefined ? { expiresAt } : {}),
    });
    if (!updated) {
      return NextResponse.json({ success: false, error: "Cache entry not found." }, { status: 404, headers: NO_STORE });
    }

    return NextResponse.json({ success: true, cacheId: body.cacheId }, { headers: NO_STORE });
  } catch (err) {
    console.error("[api:admin:response-cache] PATCH failed", err);
    return NextResponse.json(
      {
        success: false,
        error: err instanceof OperationError && err.status < 500
          ? "Invalid request."
          : "Cache status could not be updated.",
      },
      { status: err instanceof OperationError ? err.status : 503, headers: NO_STORE }
    );
  }
}

// ---------------------------------------------------------------------------
// DELETE — flush all entries OR evict a single entry by ?id=<uuid>
// ---------------------------------------------------------------------------
export async function DELETE(req: NextRequest) {
  const auth = await authorizeAdminApi({ requireMfa: true });
  if (!auth.ok) return auth.response;

  try {
    const entryId = req.nextUrl.searchParams.get("id");
    if (entryId) {
      const uuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
      if (!uuid.test(entryId)) {
        return NextResponse.json(
          { success: false, error: "Invalid entry ID." },
          { status: 400, headers: NO_STORE }
        );
      }
      await deleteResponseCacheEntry(entryId);
      return NextResponse.json({ success: true, evicted: entryId }, { headers: NO_STORE });
    }

    await deleteResponseCacheEntry();
    return NextResponse.json({ success: true, flushed: true }, { headers: NO_STORE });
  } catch (err) {
    console.error("[api:admin:response-cache] DELETE failed", err);
    return NextResponse.json(
      { success: false, error: "Cache operation failed." },
      { status: 503, headers: NO_STORE }
    );
  }
}
