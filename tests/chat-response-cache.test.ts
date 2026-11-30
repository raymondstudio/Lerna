import { beforeEach, describe, expect, it, vi } from "vitest";

const mocks = vi.hoisted(() => ({
  generateText: vi.fn(),
  lookupCache: vi.fn(),
  storeCache: vi.fn(),
  readyMaterials: vi.fn(),
  retrieveMaterials: vi.fn(),
}));

vi.mock("@/lib/gemini/client", () => ({ generateText: mocks.generateText }));
vi.mock("@/lib/ai/response-cache", async (importOriginal) => {
  const actual = await importOriginal<typeof import("@/lib/ai/response-cache")>();
  return {
    ...actual,
    lookupResponseCache: mocks.lookupCache,
    storeResponseCache: mocks.storeCache,
  };
});
vi.mock("@/lib/repositories/materials", () => ({
  selectReadyOwnedMaterialIds: mocks.readyMaterials,
}));
vi.mock("@/lib/materials/retrieval", () => ({
  formatRagContext: vi.fn(),
  retrieveMaterialContext: mocks.retrieveMaterials,
}));
vi.mock("@/lib/profile", () => ({
  buildAIProfileContext: () => "\nPersonalized learner profile.",
  normalizeProfile: () => ({ id: "learner-a" }),
}));
vi.mock("@/lib/supabase/server", () => ({
  createSupabaseServerClient: vi.fn(async () => ({
    from: () => {
      const query = {
        select: () => query,
        eq: () => query,
        single: async () => ({ data: {}, error: null }),
        maybeSingle: async () => ({ data: {}, error: null }),
      };
      return query;
    },
  })),
}));

import { getAIResponse } from "@/lib/chat/service";

const question = { id: "user-message", role: "user" as const, content: "Explain OOP.", timestamp: 1 };

describe("chat response-cache safety", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mocks.lookupCache.mockResolvedValue({
      id: "00000000-0000-4000-8000-000000000001",
      answerText: "Verified synthetic answer.",
      similarity: 1,
      tier: "exact",
    });
    mocks.storeCache.mockResolvedValue(null);
    mocks.generateText.mockResolvedValue({
      text: "Fresh synthetic answer.",
      usage: { promptTokens: 1, completionTokens: 1, tokenSource: "provider" },
    });
    mocks.readyMaterials.mockResolvedValue([]);
    mocks.retrieveMaterials.mockResolvedValue({ chunks: [], sources: [] });
  });

  it("serves a safe cache hit without invoking Gemini generation", async () => {
    const result = await getAIResponse([question]);

    expect(result.content).toBe("Verified synthetic answer.");
    expect(result.responseCacheId).toBe("00000000-0000-4000-8000-000000000001");
    expect(mocks.generateText).not.toHaveBeenCalled();
    expect(mocks.lookupCache).toHaveBeenCalledOnce();
  });

  it("does not use global answers for a private-material scoped request", async () => {
    await getAIResponse([question], "session-a", "learner-a", ["private-material-a"]);

    expect(mocks.lookupCache).not.toHaveBeenCalled();
    expect(mocks.generateText).toHaveBeenCalledOnce();
  });

  it("does not use global answers for conversation follow-ups", async () => {
    await getAIResponse([
      question,
      { id: "assistant-message", role: "assistant", content: "Prior answer.", timestamp: 2 },
      { id: "follow-up", role: "user", content: "Why?", timestamp: 3 },
    ]);

    expect(mocks.lookupCache).not.toHaveBeenCalled();
    expect(mocks.generateText).toHaveBeenCalledOnce();
  });

  it("does not cache an answer personalized with profile context", async () => {
    await getAIResponse([question], undefined, "learner-a");

    expect(mocks.lookupCache).not.toHaveBeenCalled();
    expect(mocks.storeCache).not.toHaveBeenCalled();
    expect(mocks.generateText).toHaveBeenCalledOnce();
  });
});
