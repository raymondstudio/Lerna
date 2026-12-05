import { beforeEach, describe, expect, it, vi } from "vitest";
import { NextRequest } from "next/server";

const mocks = vi.hoisted(() => ({
  authorize: vi.fn(),
  listPacks: vi.fn(),
  generate: vi.fn(),
  search: vi.fn(),
  extract: vi.fn(),
  save: vi.fn(),
}));

vi.mock("@/lib/auth/require-active-user-api", () => ({
  authorizeActiveUserApi: mocks.authorize,
}));
vi.mock("@/lib/repositories/course-materials", () => ({
  CourseMaterialsError: class CourseMaterialsError extends Error {
    constructor(public status: number, public code: string, message: string) { super(message); }
  },
  listCourseMaterialPacks: mocks.listPacks,
  saveCourseMaterialPack: mocks.save,
}));
vi.mock("@/lib/repositories/operations", () => ({
  OperationError: class OperationError extends Error {
    constructor(message: string, public status = 503) { super(message); }
  },
}));
vi.mock("@/lib/ai/client", () => ({ generateText: mocks.generate }));
vi.mock("@/lib/course-materials/wikipedia", () => ({
  OpenSourceResearchError: class OpenSourceResearchError extends Error {},
  searchOpenReferences: mocks.search,
}));
vi.mock("@/lib/materials/extract", () => ({ extractMaterialText: mocks.extract }));

import { POST as generateCourseMaterials } from "@/app/api/course-materials/route";
import { POST as saveCourseMaterials } from "@/app/api/course-materials/save/route";

const courseId = "00000000-0000-4000-8000-000000000001";
const operationId = "00000000-0000-4000-8000-000000000002";
const source = {
  id: "W1",
  type: "wikipedia" as const,
  title: "Cell biology",
  url: "https://en.wikipedia.org/w/index.php?curid=17&oldid=99",
  license: "CC BY-SA 4.0",
  revisionId: 99,
  accessedAt: "2026-12-05T00:00:00.000Z",
};
const draftContent = [
  "# Cell biology study guide",
  "",
  `Cell biology examines the structure and function of cells. ${"[W1] ".repeat(20)}`,
  "## Question coverage map",
  "| Question | Topics and note sections |",
  "| --- | --- |",
  "| Q1 | Cell structure and function |",
  "## Coverage and limitations",
  "This guide is based on the supplied past question.",
  "Additional explanation for a learner. ".repeat(20),
].join("\n");

beforeEach(() => {
  vi.clearAllMocks();
  mocks.authorize.mockResolvedValue({ ok: true, user: { id: "user-a" }, supabase: {} });
  mocks.extract.mockResolvedValue([{ text: "Explain the structure and function of a cell." }]);
  mocks.search.mockResolvedValue([{ source, excerpt: "Verified cell biology evidence.".repeat(15) }]);
  mocks.generate.mockResolvedValue({ text: draftContent, operation: { id: operationId, outcome: "succeeded" } });
  mocks.save.mockResolvedValue({
    id: operationId,
    course_id: courseId,
    title: "Cell biology review",
    content: draftContent,
    sources: [source],
    research_note: null,
    created_at: "2026-12-05T00:00:00.000Z",
  });
});

describe("course material draft generation and saving", () => {
  it("does not generate from an automatically selected course or saved questions", async () => {
    const response = await generateCourseMaterials(new NextRequest("http://127.0.0.1:3100/api/course-materials", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ operationId }),
    }));

    expect(response.status).toBe(400);
    expect((await response.json()).error.code).toBe("QUESTION_FILE_REQUIRED");
    expect(mocks.extract).not.toHaveBeenCalled();
    expect(mocks.search).not.toHaveBeenCalled();
  });

  it("extracts a selected question file only during generation and returns an unsaved draft", async () => {
    const form = new FormData();
    form.set("payload", JSON.stringify({ operationId }));
    form.set("questionFile", new File(["question file content"], "questions.txt", { type: "text/plain" }));
    const request = new NextRequest("http://127.0.0.1:3100/api/course-materials", { method: "POST", body: form });

    const response = await generateCourseMaterials(request);
    const payload = await response.json();

    expect(response.status).toBe(200);
    expect(mocks.extract).toHaveBeenCalledOnce();
    expect(payload.data.draft).toMatchObject({
      coverageQuestionCount: 1,
      sources: [source],
    });
    expect(payload.data.pack).toBeUndefined();
    expect(mocks.save).not.toHaveBeenCalled();
  });

  it("tracks numbered questions separately for the required coverage map", async () => {
    mocks.extract.mockResolvedValueOnce([{
      text: "Question 1: Explain cell structure.\n\nQuestion 2: Describe cell division.",
    }]);
    mocks.generate.mockResolvedValueOnce({
      text: draftContent.replace(
        "| Q1 | Cell structure and function |",
        "| Q1 | Cell structure and function |\n| Q2 | Cell division |",
      ),
      operation: { id: operationId, outcome: "succeeded" },
    });
    const form = new FormData();
    form.set("payload", JSON.stringify({ operationId }));
    form.set("questionFile", new File(["question file content"], "questions.txt", { type: "text/plain" }));
    const response = await generateCourseMaterials(new NextRequest("http://127.0.0.1:3100/api/course-materials", {
      method: "POST",
      body: form,
    }));

    expect(response.status).toBe(200);
    expect((await response.json()).data.draft.coverageQuestionCount).toBe(2);
  });

  it("saves only after an explicit valid title is provided", async () => {
    const response = await saveCourseMaterials(new NextRequest("http://127.0.0.1:3100/api/course-materials/save", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        courseId,
        title: "  Cell biology review  ",
        content: draftContent,
        sources: [source],
        coverageQuestionCount: 1,
        researchNote: null,
      }),
    }));

    expect(response.status).toBe(200);
    expect(mocks.save).toHaveBeenCalledWith(expect.objectContaining({
      userId: "user-a",
      courseId,
      title: "Cell biology review",
    }));
  });

  it("does not save when the learner has not entered a title", async () => {
    const response = await saveCourseMaterials(new NextRequest("http://127.0.0.1:3100/api/course-materials/save", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        courseId,
        title: "  ",
        content: draftContent,
        sources: [source],
        coverageQuestionCount: 1,
        researchNote: null,
      }),
    }));

    expect(response.status).toBe(400);
    expect(mocks.save).not.toHaveBeenCalled();
  });

  it("rejects malformed source URLs before writing a guide", async () => {
    const response = await saveCourseMaterials(new NextRequest("http://127.0.0.1:3100/api/course-materials/save", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        courseId,
        title: "Cell biology review",
        content: draftContent,
        sources: [{ ...source, url: "javascript:alert(1)" }],
        coverageQuestionCount: 1,
        researchNote: null,
      }),
    }));

    expect(response.status).toBe(400);
    expect(mocks.save).not.toHaveBeenCalled();
  });
});
