import { beforeEach, describe, expect, it, vi } from "vitest";
import { NextRequest } from "next/server";

const mocks = vi.hoisted(() => ({ authorize: vi.fn(), invoices: vi.fn() }));
vi.mock("@/lib/auth/require-active-user-api", () => ({ authorizeActiveUserApi: mocks.authorize }));
vi.mock("@/lib/repositories/billing", () => ({ getInvoices: mocks.invoices }));

import { GET as getInvoices } from "@/app/api/account/invoices/route";
import { GET as getOnboarding, POST as saveOnboarding } from "@/app/api/account/onboarding/route";
import { GET as getSubscription } from "@/app/api/account/subscription/route";
import { GET as getUsage } from "@/app/api/account/usage/route";
import { GET as getCourses, POST as createCourse } from "@/app/api/courses/route";
import { GET as getCourse, PATCH as editCourse, DELETE as deleteCourse } from "@/app/api/courses/[id]/route";
import { GET as getFeedback, POST as createFeedback } from "@/app/api/feedback/route";
import { GET as searchInstitutions } from "@/app/api/institutions/search/route";
import { GET as getQuiz } from "@/app/api/quiz/[id]/route";
import { GET as getTickets, POST as createTicket } from "@/app/api/tickets/route";
import { GET as getCourseMaterials, POST as createCourseMaterials } from "@/app/api/course-materials/route";
import { POST as saveCourseMaterials } from "@/app/api/course-materials/save/route";
import { DELETE as deleteCourseMaterial, GET as getCourseMaterial } from "@/app/api/course-materials/[id]/route";

const request = () => new NextRequest("http://127.0.0.1:3100/api/fixture", { method: "POST", body: "{}", headers: { "Content-Type": "application/json" } });
const context = { params: Promise.resolve({ id: "00000000-0000-4000-8000-000000000001" }) };

describe("older account and learner APIs use the active-account boundary", () => {
  beforeEach(() => { mocks.authorize.mockReset(); mocks.invoices.mockReset(); });

  it("returns the suspension response before any legacy read or write", async () => {
    const suspended = Response.json({ code: "ACCOUNT_INACTIVE" }, { status: 403 });
    mocks.authorize.mockResolvedValue({ ok: false, response: suspended });
    const handlers = [
      () => getInvoices(), () => getOnboarding(), () => saveOnboarding(request()),
      () => getSubscription(), () => getUsage(), () => getCourses(request()), () => createCourse(request()),
      () => getCourse(request(), context), () => editCourse(request(), context), () => deleteCourse(request(), context),
      () => getFeedback(), () => createFeedback(request()), () => searchInstitutions(request()),
      () => getQuiz(request(), context), () => getTickets(), () => createTicket(request()),
    ];
    for (const handle of handlers) expect((await handle()).status).toBe(403);
    expect(mocks.authorize).toHaveBeenCalledTimes(handlers.length);
    expect(mocks.invoices).not.toHaveBeenCalled();
  });

  it("blocks course material reads, generation, and deletion before repository work", async () => {
    const suspended = Response.json({ code: "ACCOUNT_INACTIVE" }, { status: 403 });
    mocks.authorize.mockResolvedValue({ ok: false, response: suspended });
    const handlers = [
      () => getCourseMaterials(new NextRequest("http://127.0.0.1:3100/api/course-materials?courseId=00000000-0000-4000-8000-000000000001")),
      () => createCourseMaterials(request()),
      () => saveCourseMaterials(request()),
      () => getCourseMaterial(request(), context),
      () => deleteCourseMaterial(request(), context),
    ];
    for (const handle of handlers) expect((await handle()).status).toBe(403);
    expect(mocks.authorize).toHaveBeenCalledTimes(handlers.length);
  });

  it("rejects oversized course material generation requests before parsing JSON", async () => {
    mocks.authorize.mockResolvedValue({ ok: true, user: { id: "user-a" }, supabase: {} });
    const form = new FormData();
    form.set("payload", "x".repeat(9_000));
    form.set("questionFile", new File(["question content"], "questions.txt", { type: "text/plain" }));
    const oversized = new NextRequest("http://127.0.0.1:3100/api/course-materials", { method: "POST", body: form });
    expect((await createCourseMaterials(oversized)).status).toBe(413);
  });

  it("allows a validated account to load only its invoice scope", async () => {
    mocks.authorize.mockResolvedValueOnce({ ok: true, user: { id: "user-a" }, supabase: {} });
    mocks.invoices.mockResolvedValueOnce([{ id: "invoice-a" }]);
    const response = await getInvoices();
    expect(response.status).toBe(200);
    expect(mocks.invoices).toHaveBeenCalledWith("user-a");
    expect((await response.json()).invoices).toEqual([{ id: "invoice-a" }]);
  });

  it("reports a foreign course as missing on both read and delete", async () => {
    const query = { select: vi.fn(), eq: vi.fn(), delete: vi.fn(), maybeSingle: vi.fn() };
    for (const method of ["select", "eq", "delete"] as const) query[method].mockReturnValue(query);
    query.maybeSingle.mockResolvedValue({ data: null, error: null });
    const from = vi.fn().mockReturnValue(query);
    mocks.authorize.mockResolvedValue({ ok: true, user: { id: "user-a" }, supabase: { from } });
    expect((await getCourse(request(), context)).status).toBe(404);
    expect((await deleteCourse(request(), context)).status).toBe(404);
    expect(query.eq).toHaveBeenCalledWith("user_id", "user-a");
  });
});

describe("admin route error sanitization and broadcast audit boundary", () => {
  it("does not copy broadcast title into a legacy audit_logs insert or leak raw errors", async () => {
    const authorizeAdmin = vi.fn().mockResolvedValue({
      ok: true,
      user: { id: "11111111-1111-4111-8111-111111111111" },
      supabase: {
        from: vi.fn((table: string) => {
          if (table === "audit_logs") throw new Error("Legacy audit_logs insert must not be called");
          return {
            insert: vi.fn().mockReturnValue({
              select: vi.fn().mockReturnValue({
                single: vi.fn().mockResolvedValue({ data: { id: "b-1", title: "Private Title", status: "published" }, error: null }),
              }),
            }),
          };
        }),
      },
    });
    vi.doMock("@/lib/auth/require-admin-api", () => ({ authorizeAdminApi: authorizeAdmin }));
    const { POST } = await import("@/app/api/admin/broadcasts/route");
    const res = await POST(new NextRequest("http://127.0.0.1:3100/api/admin/broadcasts", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ title: "Private Title", content: "Body", status: "published", targetAudience: "all" }),
    }));
    expect(res.status).toBe(200);
    expect(res.headers.get("cache-control")).toContain("no-store");
  });
});

