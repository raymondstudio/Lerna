import { beforeEach, describe, expect, it, vi } from "vitest";
import { NextRequest } from "next/server";

const mocks = vi.hoisted(() => ({
  authorizeAdmin: vi.fn(),
  authorizeActive: vi.fn(),
  analytics: vi.fn(),
  updateAnswer: vi.fn(),
  deleteEntry: vi.fn(),
  recordFeedback: vi.fn(),
}));

vi.mock("@/lib/auth/require-admin-api", () => ({ authorizeAdminApi: mocks.authorizeAdmin }));
vi.mock("@/lib/auth/require-active-user-api", () => ({ authorizeActiveUserApi: mocks.authorizeActive }));
vi.mock("@/lib/repositories/response-cache", () => ({
  getResponseCacheAnalytics: mocks.analytics,
  updateResponseCacheAnswer: mocks.updateAnswer,
  deleteResponseCacheEntry: mocks.deleteEntry,
  recordResponseCacheFeedback: mocks.recordFeedback,
}));

import {
  DELETE as deleteCache,
  GET as getCacheAnalytics,
  PATCH as updateCache,
} from "@/app/api/admin/response-cache/route";
import { POST as submitFeedback } from "@/app/api/response-cache/feedback/route";

const cacheId = "00000000-0000-4000-8000-000000000001";

describe("response-cache API boundaries", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mocks.authorizeAdmin.mockResolvedValue({ ok: true, user: { id: "admin-a" } });
    mocks.authorizeActive.mockResolvedValue({
      ok: true,
      user: { id: "learner-a" },
      supabase: {},
    });
    mocks.analytics.mockResolvedValue({ totalCanonicalQuestions: 1 });
    mocks.updateAnswer.mockResolvedValue(true);
    mocks.deleteEntry.mockResolvedValue(undefined);
    mocks.recordFeedback.mockResolvedValue(true);
  });

  it("returns analytics only after server-side administrator authorization", async () => {
    const response = await getCacheAnalytics();
    expect(response.status).toBe(200);
    expect(mocks.authorizeAdmin).toHaveBeenCalledOnce();
    expect(mocks.analytics).toHaveBeenCalledOnce();
  });

  it("requires MFA to verify and version an answer", async () => {
    const response = await updateCache(new NextRequest("http://localhost/api/admin/response-cache", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ cacheId, status: "verified", answerText: "Corrected answer" }),
    }));

    expect(response.status).toBe(200);
    expect(mocks.authorizeAdmin).toHaveBeenCalledWith({ requireMfa: true });
    expect(mocks.updateAnswer).toHaveBeenCalledWith({
      cacheId,
      status: "verified",
      answerText: "Corrected answer",
    });
  });

  it("requires MFA before cache eviction", async () => {
    const response = await deleteCache(new NextRequest(`http://localhost/api/admin/response-cache?id=${cacheId}`));
    expect(response.status).toBe(200);
    expect(mocks.authorizeAdmin).toHaveBeenCalledWith({ requireMfa: true });
    expect(mocks.deleteEntry).toHaveBeenCalledWith(cacheId);
  });

  it("records feedback against the authenticated learner, not a client-supplied identity", async () => {
    const response = await submitFeedback(new Request("http://localhost/api/response-cache/feedback", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ cacheId, rating: -1, userId: "learner-b" }),
    }));

    expect(response.status).toBe(200);
    expect(mocks.recordFeedback).toHaveBeenCalledWith({ cacheId, userId: "learner-a", rating: -1 });
  });

  it("rejects malformed feedback without writing", async () => {
    const response = await submitFeedback(new Request("http://localhost/api/response-cache/feedback", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ cacheId, rating: 0 }),
    }));

    expect(response.status).toBe(400);
    expect(mocks.recordFeedback).not.toHaveBeenCalled();
  });
});
