import { NextResponse } from "next/server";
import { z } from "zod";
import { authorizeActiveUserApi } from "@/lib/auth/require-active-user-api";
import { CourseMaterialsError, saveCourseMaterialPack } from "@/lib/repositories/course-materials";
import { validateCourseMaterialDraft, type MaterialReference } from "@/lib/course-materials/draft";
import { MaterialBoundaryError, readBoundedBody } from "@/lib/uploads/validation";

const uuid = z.string().uuid();
function isWikipediaRevisionUrl(value: string) {
  try {
    const url = new URL(value);
    return url.origin === "https://en.wikipedia.org"
      && url.pathname === "/w/index.php"
      && /^\d+$/.test(url.searchParams.get("curid") ?? "")
      && /^\d+$/.test(url.searchParams.get("oldid") ?? "");
  } catch {
    return false;
  }
}
const wikipediaReference = z.object({
  id: z.string().regex(/^W\d+$/),
  type: z.literal("wikipedia"),
  title: z.string().min(1).max(300),
  url: z.string().url().refine(isWikipediaRevisionUrl),
  license: z.literal("CC BY-SA 4.0"),
  revisionId: z.number().int().positive(),
  accessedAt: z.string().datetime(),
}).strict();
const uploadedReference = z.object({
  id: z.string().regex(/^M\d+$/),
  type: z.literal("uploaded_material"),
  title: z.string().min(1).max(300),
  locator: z.string().max(200).optional(),
}).strict();
const saveSchema = z.object({
  courseId: uuid,
  title: z.string().trim().min(1).max(200),
  content: z.string().min(500).max(60_000),
  sources: z.array(z.union([wikipediaReference, uploadedReference])).min(1).max(12)
    .refine((sources) => new Set(sources.map((source) => source.id)).size === sources.length),
  coverageQuestionCount: z.number().int().min(1).max(30),
  researchNote: z.string().max(1_000).nullable(),
}).strict();

export async function POST(request: Request) {
  const auth = await authorizeActiveUserApi();
  if (!auth.ok) return auth.response;

  let payload: unknown;
  try {
    const bytes = await readBoundedBody(request, 300_000);
    payload = JSON.parse(new TextDecoder().decode(bytes));
  } catch (error) {
    if (error instanceof MaterialBoundaryError) {
      return NextResponse.json({ error: { code: error.code, message: error.message } }, { status: error.status });
    }
    return NextResponse.json({ error: { code: "INVALID_REQUEST", message: "The save request is invalid." } }, { status: 400 });
  }
  const parsed = saveSchema.safeParse(payload);
  if (!parsed.success) {
    return NextResponse.json({ error: { code: "INVALID_REQUEST", message: "Enter a title and choose a valid course before saving." } }, { status: 400 });
  }

  try {
    const sources = parsed.data.sources as MaterialReference[];
    const validated = validateCourseMaterialDraft(
      parsed.data.content,
      sources,
      Array.from({ length: parsed.data.coverageQuestionCount }, (_, index) => `Q${index + 1}`),
    );
    const pack = await saveCourseMaterialPack({
      userId: auth.user.id,
      courseId: parsed.data.courseId,
      title: parsed.data.title,
      content: validated.content,
      sources: validated.references,
      researchNote: parsed.data.researchNote,
    });
    return NextResponse.json({ data: { pack } }, { headers: { "Cache-Control": "private, no-store" } });
  } catch (error) {
    if (error instanceof CourseMaterialsError) {
      return NextResponse.json({ error: { code: error.code, message: error.message } }, { status: error.status });
    }
    console.error("[api:course-materials:save] request failed", {
      errorType: error instanceof Error ? error.name : "unknown",
    });
    return NextResponse.json({ error: { code: "SAVE_FAILED", message: "The generated guide could not be saved." } }, { status: 503 });
  }
}
