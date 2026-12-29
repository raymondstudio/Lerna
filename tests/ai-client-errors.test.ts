import { beforeEach, describe, expect, it, vi } from "vitest";

const fake = vi.hoisted(() => ({
  groq: vi.fn(),
  xai: vi.fn(),
  gemini: vi.fn(),
  reserve: vi.fn(),
  finalize: vi.fn(),
}));

vi.mock("@/lib/ai/config", () => ({
  getAIConfig: () => ({
    activeProvider: "groq",
    fallbackEnabled: false,
    groq: { apiKey: "test-key", model: "test-groq-model" },
    xai: { apiKey: "", model: "test-xai-model" },
    gemini: { apiKey: "", model: "test-gemini-model" },
  }),
  isProviderKeyConfigured: (provider: string) => provider === "groq",
}));
vi.mock("@/lib/ai/providers/groq", () => ({
  groqProvider: { generateText: fake.groq },
}));
vi.mock("@/lib/ai/providers/xai", () => ({
  xaiProvider: { generateText: fake.xai },
}));
vi.mock("@/lib/ai/providers/gemini", () => ({
  geminiProvider: { generateText: fake.gemini },
}));
vi.mock("@/lib/repositories/operations", () => ({
  reserveProviderOperation: fake.reserve,
  OperationError: class OperationError extends Error {
    constructor(message: string, public readonly status = 503) { super(message); }
  },
}));
vi.mock("@/lib/ai/mock", () => ({ getMockAnswer: vi.fn() }));
vi.mock("@/lib/activity/environment", () => ({ activityEnvironment: () => "test" }));

import { generateText } from "@/lib/ai/client";

beforeEach(() => {
  vi.clearAllMocks();
  vi.stubEnv("LERNA_TEST_MODE", "");
  fake.groq.mockResolvedValue({ text: "ok", raw: {} });
  fake.reserve.mockResolvedValue({ id: "operation-id", finalize: fake.finalize });
  fake.finalize.mockResolvedValue(undefined);
});

describe("shared AI provider error details", () => {
  it("reports the selected provider and upstream status for SDK errors", async () => {
    fake.groq.mockRejectedValueOnce(Object.assign(new Error("private provider response"), { status: 429 }));

    await expect(generateText("prompt")).rejects.toMatchObject({
      message: "Groq quota or rate limit reached. Check provider quota and retry shortly.",
      status: 429,
    });
    expect(fake.finalize).toHaveBeenCalledWith("unknown", expect.anything());
  });

  it("does not expose raw provider error text when no HTTP status is available", async () => {
    fake.groq.mockRejectedValueOnce(new TypeError("fetch failed"));

    await expect(generateText("prompt")).rejects.toMatchObject({
      message: "Groq failed before confirming a response. Check the server logs for provider diagnostics.",
      status: 502,
    });
  });
});
