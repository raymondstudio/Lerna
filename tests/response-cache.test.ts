import { beforeEach, describe, expect, it, vi } from "vitest";

const mocks = vi.hoisted(() => ({
  generateEmbedding: vi.fn(),
  findVariant: vi.fn(),
  storeEmbedding: vi.fn(),
  findSimilar: vi.fn(),
  recordHit: vi.fn(),
  recordAsk: vi.fn(),
  recordMiss: vi.fn(),
  storeAnswer: vi.fn(),
}));

vi.mock("@/lib/gemini/client", () => ({
  generateEmbedding: mocks.generateEmbedding,
}));

vi.mock("@/lib/repositories/response-cache", () => ({
  findResponseCacheVariant: mocks.findVariant,
  storeResponseCacheEmbedding: mocks.storeEmbedding,
  findSimilarResponseCache: mocks.findSimilar,
  recordResponseCacheHit: mocks.recordHit,
  recordResponseCacheQuestionAsk: mocks.recordAsk,
  recordResponseCacheMiss: mocks.recordMiss,
  storeResponseCacheAnswer: mocks.storeAnswer,
}));

import {
  analyzeCacheQuestion,
  isResponseCacheEligible,
  lookupResponseCache,
} from "@/lib/ai/response-cache";

const vector = () => new Array(768).fill(0.125);
const answer = (overrides: Record<string, unknown> = {}) => ({
  id: "00000000-0000-4000-8000-000000000001",
  questionText: "What is object-oriented programming?",
  answerText: "A verified, synthetic explanation.",
  status: "verified",
  expiresAt: null,
  answerVersion: 1,
  intentCategory: "concept_explanation",
  subject: "computer_science",
  topic: "object-oriented-programming",
  similarity: 0.96,
  ...overrides,
});

describe("semantic response cache", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mocks.findVariant.mockResolvedValue(null);
    mocks.generateEmbedding.mockResolvedValue(vector());
    mocks.storeEmbedding.mockResolvedValue(vector());
    mocks.findSimilar.mockResolvedValue(answer());
    mocks.recordHit.mockResolvedValue(true);
    mocks.recordAsk.mockResolvedValue(true);
    mocks.recordMiss.mockResolvedValue(undefined);
    mocks.storeAnswer.mockResolvedValue("00000000-0000-4000-8000-000000000001");
  });

  it("uses semantic matching for equivalent educational questions with different wording", async () => {
    const prompts = [
      "What is object-oriented programming?",
      "Explain OOP.",
      "Teach me the concept of object-oriented programming.",
    ];

    for (const prompt of prompts) {
      await expect(lookupResponseCache(prompt, "chat", { userId: "learner-a" })).resolves.toMatchObject({
        tier: "semantic",
        answerText: "A verified, synthetic explanation.",
      });
    }

    expect(mocks.findSimilar).toHaveBeenCalledTimes(3);
    expect(mocks.recordHit).toHaveBeenCalledTimes(3);
    expect(mocks.generateEmbedding).toHaveBeenCalledTimes(3);
  });

  it("rejects similar wording with a different intent before embedding or lookup", async () => {
    expect(analyzeCacheQuestion("What is object-oriented programming?").intentCategory)
      .toBe("concept_explanation");
    expect(analyzeCacheQuestion("How do I implement object-oriented programming?").intentCategory)
      .toBe("procedure");
    await expect(lookupResponseCache("How do I implement object-oriented programming?")).resolves.toBeNull();
    expect(mocks.generateEmbedding).not.toHaveBeenCalled();
    expect(mocks.findSimilar).not.toHaveBeenCalled();
  });

  it("reuses an exact variant embedding without another provider operation", async () => {
    mocks.findVariant.mockResolvedValue({
      questionText: "Explain OOP.",
      embedding: vector(),
      canonicalQuestionId: "00000000-0000-4000-8000-000000000001",
      intentCategory: "concept_explanation",
      subject: "computer_science",
      topic: "object-oriented-programming",
      answer: answer(),
    });

    await expect(lookupResponseCache("Explain OOP.", "chat", { userId: "learner-a" })).resolves.toMatchObject({
      tier: "exact",
      similarity: 1,
    });
    expect(mocks.generateEmbedding).not.toHaveBeenCalled();
    expect(mocks.findSimilar).not.toHaveBeenCalled();
    expect(mocks.recordAsk).toHaveBeenCalledWith(expect.objectContaining({ embeddingReused: true }));
    expect(mocks.recordHit).toHaveBeenCalledWith(expect.objectContaining({ tier: "exact" }));
  });

  it("only serves semantic candidates at the configured high-confidence threshold", async () => {
    mocks.findSimilar.mockResolvedValue(answer({ similarity: 0.88 }));
    await expect(lookupResponseCache("Explain OOP.")).resolves.toBeNull();
    expect(mocks.findSimilar).toHaveBeenCalledWith(expect.objectContaining({ threshold: 0.8 }));
    expect(mocks.recordMiss).toHaveBeenCalledTimes(1);
    expect(mocks.recordHit).not.toHaveBeenCalled();
  });

  it.each(["Why?", "Explain that further.", "Give another example.", "What about the second method?", "What does it mean?"])(
    "protects follow-up question %s from global cache matching",
    async (question) => {
      expect(isResponseCacheEligible(question, { messageCount: 1 })).toBe(false);
      await expect(lookupResponseCache(question)).resolves.toBeNull();
      expect(mocks.findVariant).not.toHaveBeenCalled();
      expect(mocks.generateEmbedding).not.toHaveBeenCalled();
    }
  );

  it("keeps document-scoped, profile-personalized, and historical requests out of the global cache", () => {
    expect(isResponseCacheEligible("Explain OOP.", { messageCount: 1, documentIds: ["doc-a"] })).toBe(false);
    expect(isResponseCacheEligible("Explain OOP.", { messageCount: 1, profileContext: "Advanced learner" })).toBe(false);
    expect(isResponseCacheEligible("Explain OOP.", { messageCount: 2 })).toBe(false);
    expect(isResponseCacheEligible("Explain OOP in simple terms.", { messageCount: 1 })).toBe(false);
    expect(isResponseCacheEligible("Explain OOP with an example.", { messageCount: 1 })).toBe(false);
  });

  it.each([
    ["disabled", answer({ status: "disabled" })],
    ["expired", answer({ status: "expired" })],
    ["stale", answer({ expiresAt: "2000-01-01T00:00:00.000Z" })],
  ])("falls through for an exact %s answer", async (_label, cachedAnswer) => {
    mocks.findVariant.mockResolvedValue({
      questionText: "Explain OOP.",
      embedding: vector(),
      canonicalQuestionId: "00000000-0000-4000-8000-000000000001",
      intentCategory: "concept_explanation",
      subject: "computer_science",
      topic: "object-oriented-programming",
      answer: cachedAnswer,
    });

    await expect(lookupResponseCache("Explain OOP.")).resolves.toBeNull();
    expect(mocks.recordMiss).toHaveBeenCalledTimes(1);
    expect(mocks.recordHit).not.toHaveBeenCalled();
  });

  it("fails open when the cache database is unavailable", async () => {
    mocks.findVariant.mockRejectedValueOnce(new Error("synthetic database failure"));
    await expect(lookupResponseCache("Explain OOP.")).resolves.toBeNull();
    expect(mocks.generateEmbedding).not.toHaveBeenCalled();
  });

  it("accounts query embeddings under the dedicated provider request type", async () => {
    await lookupResponseCache("Explain OOP.", "chat", { userId: "learner-a" });
    expect(mocks.generateEmbedding).toHaveBeenCalledWith(
      "explain oop",
      "RETRIEVAL_QUERY",
      { userId: "learner-a", requestType: "response_cache_embedding" }
    );
  });
});
