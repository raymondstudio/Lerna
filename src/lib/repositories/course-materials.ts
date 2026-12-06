import { requireActiveUserApi } from "@/lib/auth/require-active-user-api";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export class CourseMaterialsError extends Error {
  constructor(
    public readonly status: number,
    public readonly code: string,
    message: string,
  ) {
    super(message);
    this.name = "CourseMaterialsError";
  }
}

export type CourseMaterialPack = {
  id: string;
  course_id: string;
  title: string;
  content: string;
  sources: unknown[];
  research_note: string | null;
  created_at: string;
};

function assertActiveOwner(userId: string) {
  return requireActiveUserApi().then(({ user, supabase }) => {
    if (user.id !== userId) throw new CourseMaterialsError(403, "OWNER_MISMATCH", "Course materials could not be saved for this account.");
    return supabase;
  });
}

export async function listCourseMaterialPacks(userId: string, courseId: string) {
  await assertActiveOwner(userId);
  const admin = createSupabaseAdminClient();
  const { data, error } = await admin.from("course_material_packs")
    .select("id,course_id,title,created_at")
    .eq("user_id", userId)
    .eq("course_id", courseId)
    .order("created_at", { ascending: false })
    .limit(20);
  if (error) throw new CourseMaterialsError(503, "PACKS_UNAVAILABLE", "Saved course materials are temporarily unavailable.");
  return data ?? [];
}

export async function saveCourseMaterialPack(input: {
  userId: string;
  courseId: string;
  title: string;
  content: string;
  sources: unknown[];
  researchNote: string | null;
}) {
  const supabase = await assertActiveOwner(input.userId);
  const { data: course, error: courseError } = await supabase.from("courses")
    .select("id")
    .eq("id", input.courseId)
    .eq("user_id", input.userId)
    .maybeSingle();
  if (courseError) throw new CourseMaterialsError(503, "COURSE_UNAVAILABLE", "Course ownership could not be verified.");
  if (!course) throw new CourseMaterialsError(404, "NOT_FOUND", "Course not found.");

  const { data, error } = await createSupabaseAdminClient().from("course_material_packs").insert({
    user_id: input.userId,
    course_id: input.courseId,
    title: input.title,
    content: input.content,
    sources: input.sources,
    research_note: input.researchNote,
  }).select("id,course_id,title,content,sources,research_note,created_at").single();
  if (error || !data) throw new CourseMaterialsError(503, "SAVE_UNAVAILABLE", "The generated guide could not be saved. Retry shortly.");
  return data as CourseMaterialPack;
}

export async function getCourseMaterialPack(userId: string, packId: string) {
  const supabase = await assertActiveOwner(userId);
  if (!UUID.test(packId)) throw new CourseMaterialsError(400, "INVALID_ID", "A valid course material identifier is required.");
  const { data: pack, error } = await createSupabaseAdminClient().from("course_material_packs")
    .select("id,course_id,title,content,sources,research_note,created_at")
    .eq("id", packId)
    .eq("user_id", userId)
    .maybeSingle();
  if (error) throw new CourseMaterialsError(503, "PACK_UNAVAILABLE", "This course material could not be loaded.");
  if (!pack) throw new CourseMaterialsError(404, "NOT_FOUND", "Course material not found.");
  const { data: course, error: courseError } = await supabase.from("courses")
    .select("id")
    .eq("id", pack.course_id)
    .eq("user_id", userId)
    .maybeSingle();
  if (courseError) throw new CourseMaterialsError(503, "COURSE_UNAVAILABLE", "Course ownership could not be verified.");
  if (!course) throw new CourseMaterialsError(404, "NOT_FOUND", "Course material not found.");
  return pack as CourseMaterialPack;
}

export async function deleteCourseMaterialPack(userId: string, packId: string) {
  const pack = await getCourseMaterialPack(userId, packId);
  const { data, error } = await createSupabaseAdminClient().from("course_material_packs")
    .delete()
    .eq("id", pack.id)
    .eq("user_id", userId)
    .select("id")
    .maybeSingle();
  if (error) throw new CourseMaterialsError(503, "DELETE_FAILED", "Course material could not be deleted.");
  if (!data) throw new CourseMaterialsError(404, "NOT_FOUND", "Course material not found.");
}
