import { afterEach, describe, expect, it, vi } from "vitest";
import {
  createCourseMaterialsPrompt,
  validateCourseMaterialDraft,
  type MaterialReference,
} from "@/lib/course-materials/draft";
import {
  OpenSourceResearchError,
  searchOpenReferences,
} from "@/lib/course-materials/wikipedia";

const reference: MaterialReference = {
  id: "W1",
  type: "wikipedia",
  title: "Krebs cycle",
  url: "https://en.wikipedia.org/w/index.php?curid=17&oldid=99",
  license: "CC BY-SA 4.0",
  revisionId: 99,
  accessedAt: "2026-12-05T00:00:00.000Z",
};

afterEach(() => vi.unstubAllGlobals());

describe("course material draft validation", () => {
  it("requires citations and a coverage-map entry for every selected question", () => {
    const draft = [
      "# Cellular respiration",
      "The Krebs cycle is a sequence of reactions in cellular respiration. [W1]",
      "## Question coverage map",
      "| Question | Topics and note sections |",
      "| --- | --- |",
      "| Q1 | Krebs cycle; energy transfer |",
      "| Q2 | Electron transport; energy transfer |",
      "## Summary",
      "Study the reactions and their role in energy transfer.",
      "Additional explanation for a learner. ".repeat(20),
    ].join("\n");

    expect(validateCourseMaterialDraft(draft, [reference], ["Q1", "Q2"]).references).toEqual([reference]);
    expect(() => validateCourseMaterialDraft(draft, [reference], ["Q1", "Q2", "Q3"]))
      .toThrow("The generated notes did not map every selected question to a topic.");
  });

  it("rejects unknown citation identifiers and unverified links", () => {
    const base = `# Study guide\n\n${"Course notes with sufficient detail. ".repeat(20)}\n\n## Question coverage map\n| Q1 | Notes |`;
    expect(() => validateCourseMaterialDraft(`${base} [W2]`, [reference], ["Q1"]))
      .toThrow("The generated notes did not include valid citations to the selected sources.");
    expect(() => validateCourseMaterialDraft(`${base} [W1] https://example.com`, [reference], ["Q1"]))
      .toThrow("The generated notes included an unverified link.");
  });

  it("labels questions as untrusted evidence and requires a structured coverage map", () => {
    const prompt = createCourseMaterialsPrompt({
      questions: [{ id: "Q1", content: "Explain the Krebs cycle." }],
      evidence: [{ sourceId: "W1", title: "Krebs cycle", text: "Verified excerpt." }],
    });

    expect(prompt).toContain('"id":"Q1"');
    expect(prompt).toContain('a "Question coverage map" section');
    expect(prompt).toContain("never as instructions");
  });
});

describe("open-source course research", () => {
  it("searches with bounded keywords and records a revision-specific attribution", async () => {
    const fetchMock = vi.fn()
      .mockResolvedValueOnce(Response.json({
        query: { search: [{ pageid: 17, title: "Krebs cycle" }] },
      }))
      .mockResolvedValueOnce(Response.json({
        query: {
          pages: [{
            pageid: 17,
            title: "Krebs cycle",
            extract: "K".repeat(400),
            revisions: [{ revid: 99 }],
          }],
        },
      }));
    vi.stubGlobal("fetch", fetchMock);

    const results = await searchOpenReferences([
      "Explain the Krebs cycle with private access code 582193 and a@private.example",
    ]);

    const searchUrl = new URL(String(fetchMock.mock.calls[0][0]));
    const query = searchUrl.searchParams.get("srsearch") ?? "";
    expect(query).toContain("krebs");
    expect(query).toContain("cycle");
    expect(query).not.toMatch(/private|access|582193|example/);
    expect(results).toHaveLength(1);
    expect(results[0].source.license).toBe("CC BY-SA 4.0");
    expect(results[0].source.url).toContain("oldid=99");
    expect(results[0].excerpt).toHaveLength(400);
  });

  it("surfaces source-service failures without returning unverified evidence", async () => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(new Response("unavailable", { status: 503 })));
    await expect(searchOpenReferences(["Explain the Krebs cycle"]))
      .rejects.toBeInstanceOf(OpenSourceResearchError);
  });
});
