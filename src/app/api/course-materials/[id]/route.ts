import { NextResponse } from "next/server";
import { authorizeActiveUserApi } from "@/lib/auth/require-active-user-api";
import { CourseMaterialsError, deleteCourseMaterialPack, getCourseMaterialPack } from "@/lib/repositories/course-materials";

type Context = { params: Promise<{ id: string }> };

function failureResponse(error: unknown) {
  if (error instanceof CourseMaterialsError) {
    return NextResponse.json({ error: { code: error.code, message: error.message } }, { status: error.status });
  }
  console.error("[api:course-materials:item] request failed", {
    errorType: error instanceof Error ? error.name : "unknown",
  });
  return NextResponse.json({ error: { code: "PACK_UNAVAILABLE", message: "Course material could not be loaded." } }, { status: 503 });
}

export async function GET(_request: Request, context: Context) {
  const auth = await authorizeActiveUserApi();
  if (!auth.ok) return auth.response;
  try {
    const { id } = await context.params;
    const pack = await getCourseMaterialPack(auth.user.id, id);
    return NextResponse.json({ data: { pack } }, { headers: { "Cache-Control": "private, no-store" } });
  } catch (error) {
    return failureResponse(error);
  }
}

export async function DELETE(_request: Request, context: Context) {
  const auth = await authorizeActiveUserApi();
  if (!auth.ok) return auth.response;
  try {
    const { id } = await context.params;
    await deleteCourseMaterialPack(auth.user.id, id);
    return NextResponse.json({ data: { deleted: true } }, { headers: { "Cache-Control": "private, no-store" } });
  } catch (error) {
    return failureResponse(error);
  }
}
