import { createHash } from "node:crypto";
import { generateEmbedding } from "@/lib/gemini/client";
import {
  findResponseCacheVariant,
  findSimilarResponseCache,
  recordResponseCacheHit,
  recordResponseCacheMiss,
  recordResponseCacheQuestionAsk,
  storeResponseCacheAnswer,
  storeResponseCacheEmbedding,
  type CacheAnswerRecord,
  type CacheQuestionMetadata,
} from "@/lib/repositories/response-cache";

const CACHE_ENABLED = process.env.RESPONSE_CACHE_ENABLED !== "false";

function readThreshold(name: string, fallback: number, min: number, max: number) {
  const raw = process.env[name];
  if (raw === undefined) return fallback;
  const value = Number(raw);
  if (!Number.isFinite(value) || value < min || value > max) {
    throw new Error(`${name} must be between ${min} and ${max}.`);
  }
  return value;
}

const SIMILARITY_THRESHOLD = readThreshold(
  "RESPONSE_CACHE_SIMILARITY_THRESHOLD",
  0.92,
  0.92,
  1
);
const CANDIDATE_THRESHOLD = readThreshold(
  "RESPONSE_CACHE_CANDIDATE_THRESHOLD",
  0.8,
  0.8,
  SIMILARITY_THRESHOLD
);

function readTtlDays() {
  const raw = process.env.RESPONSE_CACHE_TTL_DAYS;
  if (raw === undefined) return 7;
  const value = Number(raw);
  if (!Number.isInteger(value) || value < 0 || raw.trim() === "") {
    throw new Error("RESPONSE_CACHE_TTL_DAYS must be a non-negative integer.");
  }
  return value;
}

const TTL_DAYS = readTtlDays();

export interface CacheHit {
  id: string;
  answerText: string;
  similarity: number;
  tier: "exact" | "semantic";
}

export interface CacheStoreOptions {
  modelUsed?: string;
  requestType?: string;
  userId?: string;
}

export type CacheQuestionIntent =
  | "concept_explanation"
  | "comparison"
  | "procedure"
  | "calculation"
  | "follow_up"
  | "time_sensitive"
  | "other";

export interface CacheQuestionAnalysis extends CacheQuestionMetadata {
  normalizedQuestion: string;
  intentCategory: CacheQuestionIntent;
}

export interface ResponseCacheContext {
  messageCount: number;
  documentIds?: string[];
  profileContext?: string;
}

export function normalizeCacheQuestion(text: string): string {
  return text
    .normalize("NFKC")
    .toLowerCase()
    .replace(/[’‘]/g, "'")
    .replace(/[^\p{L}\p{N}]+/gu, " ")
    .trim()
    .replace(/\s+/g, " ");
}

function hashQuestion(normalizedQuestion: string): string {
  return createHash("sha256").update(normalizedQuestion, "utf8").digest("hex");
}

function isFollowUpQuestion(question: string): boolean {
  return /^(?:why|how come|explain that|explain this|explain it|say more|tell me more|give another|give me another|another example|what about|and then|which one|the second|the other)\b/.test(
    question
  ) || /^(?:what is|what are|what does|explain|describe|define)\s+(?:it|that|this|they|these|those|the same)\b/.test(question)
    || /\b(?:the second method|another example|the previous|the above|as mentioned)\b/.test(question);
}

function inferIntent(question: string): CacheQuestionIntent {
  if (isFollowUpQuestion(question)) return "follow_up";
  if (/\b(?:today|currently|current|latest|recent|right now|this week|this month|this year|as of)\b/.test(question)) {
    return "time_sensitive";
  }
  if (
    /\b(?:calculate|compute|solve|evaluate|how much|how many)\b/.test(question) ||
    /\b\d+(?:\.\d+)?\b/.test(question) ||
    /[=+*/^]/.test(question)
  ) {
    return "calculation";
  }
  if (/\b(?:compare|comparison|difference|differentiate|versus|vs)\b/.test(question)) {
    return "comparison";
  }
  if (
    /\b(?:how do i|how can i|steps to|step by step|implement|write|create|build|use)\b/.test(question)
  ) {
    return "procedure";
  }
  if (
    /^(?:what is|what are|what does|what do|define|explain|teach me|describe|meaning of)\b/.test(question) ||
    /^how does\b.*\bwork\b/.test(question)
  ) {
    return "concept_explanation";
  }
  return "other";
}

function inferSubject(question: string): string | null {
  if (/\b(?:oop|object oriented|object-oriented|software|programming|algorithm|computer science|python|javascript|java)\b/.test(question)) {
    return "computer_science";
  }
  if (/\b(?:algebra|calculus|geometry|equation|arithmetic|mathematics|math)\b/.test(question)) {
    return "mathematics";
  }
  if (/\b(?:biology|cell|organism|photosynthesis|mitosis|meiosis|genetics)\b/.test(question)) {
    return "biology";
  }
  if (/\b(?:chemistry|molecule|atom|chemical|reaction)\b/.test(question)) {
    return "chemistry";
  }
  if (/\b(?:physics|force|energy|motion|gravity|electricity)\b/.test(question)) {
    return "physics";
  }
  if (/\b(?:history|historical|century|empire|revolution)\b/.test(question)) {
    return "history";
  }
  return null;
}

function inferTopic(question: string): string | null {
  if (/\b(?:oop|object oriented|object-oriented)\b/.test(question)) {
    return "object-oriented-programming";
  }
  if (/\bphotosynthesis\b/.test(question)) return "photosynthesis";
  if (/\b(?:mitosis|meiosis)\b/.test(question)) return "cell-division";
  if (/\b(?:algebra|calculus|geometry)\b/.test(question)) {
    const topic = question.match(/\b(?:algebra|calculus|geometry)\b/);
    return topic?.[0] ?? null;
  }
  return null;
}

export function analyzeCacheQuestion(question: string): CacheQuestionAnalysis {
  const normalizedQuestion = normalizeCacheQuestion(question);
  return {
    normalizedQuestion,
    intentCategory: inferIntent(normalizedQuestion),
    subject: inferSubject(normalizedQuestion),
    topic: inferTopic(normalizedQuestion),
  };
}

function hasPersonalOrSensitiveDetails(question: string): boolean {
  const genericTutorRequest = question.replace(
    /^(?:teach me|explain to me|define for me|tell me|show me)\s+/,
    ""
  );
  return (
    /[\w.+-]+@[\w.-]+\.[A-Za-z]{2,}/.test(question) ||
    /\b(?:https?:\/\/|www\.)\S+/i.test(question) ||
    /\b(?:\+?\d[\d().\s-]{7,}\d)\b/.test(question) ||
    /\b(?:my name|my age|my address|my phone|my email|my password|social security|date of birth|i am|i'm|i have|i live|i work|diagnosed with)\b/.test(question) ||
    /\b(?:me|my|mine|we|our|you|your|yours)\b/.test(genericTutorRequest)
  );
}

function requestsCustomizedAnswer(question: string): boolean {
  return /\b(?:briefly|in short|in detail|detailed|step by step|with (?:an? )?examples?|with an analogy|use an analogy|in simple terms|simply|like i am|like i m|eli5|for beginners?|for advanced|at a beginner|at an advanced|without code|with code|in bullet points|as a story)\b/.test(question);
}

export function isGloballyCacheableQuestion(question: string): boolean {
  const analysis = analyzeCacheQuestion(question);
  return (
    analysis.normalizedQuestion.length >= 5 &&
    analysis.normalizedQuestion.length <= 1000 &&
    analysis.intentCategory === "concept_explanation" &&
    !hasPersonalOrSensitiveDetails(analysis.normalizedQuestion) &&
    !requestsCustomizedAnswer(analysis.normalizedQuestion)
  );
}

export function isResponseCacheEligible(
  question: string,
  context: ResponseCacheContext
): boolean {
  return (
    context.messageCount === 1 &&
    (context.documentIds?.length ?? 0) === 0 &&
    !context.profileContext?.trim() &&
    isGloballyCacheableQuestion(question)
  );
}

function isCompatibleQuestion(
  expected: CacheQuestionMetadata,
  candidate: CacheQuestionMetadata
): boolean {
  return (
    expected.intentCategory === candidate.intentCategory &&
    expected.subject === candidate.subject &&
    expected.topic === candidate.topic
  );
}

function isFresh(answer: CacheAnswerRecord): boolean {
  return answer.status === "verified" &&
    (!answer.expiresAt || Date.parse(answer.expiresAt) > Date.now());
}

function expiresAt(): string | null {
  if (TTL_DAYS === 0) return null;
  return new Date(Date.now() + TTL_DAYS * 86_400_000).toISOString();
}

async function getOrCreateQuestionEmbedding(input: {
  question: string;
  questionHash: string;
  requestType: string;
  userId?: string;
  metadata: CacheQuestionMetadata;
}, knownVariant?: Awaited<ReturnType<typeof findResponseCacheVariant>>): Promise<number[]> {
  const existing = knownVariant === undefined
    ? await findResponseCacheVariant(input.questionHash, input.requestType)
    : knownVariant;
  if (existing) return existing.embedding;

  const embedding = await generateEmbedding(
    normalizeCacheQuestion(input.question),
    "RETRIEVAL_QUERY",
    {
      userId: input.userId,
      requestType: "response_cache_embedding",
    }
  );
  return storeResponseCacheEmbedding({
    questionHash: input.questionHash,
    questionText: input.question,
    embedding,
    requestType: input.requestType,
    metadata: input.metadata,
  });
}

export async function lookupResponseCache(
  question: string,
  requestType = "chat",
  options: { userId?: string } = {}
): Promise<CacheHit | null> {
  if (!CACHE_ENABLED || !isGloballyCacheableQuestion(question)) return null;

  try {
    const analysis = analyzeCacheQuestion(question);
    const questionHash = hashQuestion(analysis.normalizedQuestion);
    const metadata: CacheQuestionMetadata = {
      intentCategory: analysis.intentCategory,
      subject: analysis.subject,
      topic: analysis.topic,
    };
    const existing = await findResponseCacheVariant(questionHash, requestType);

    let embedding: number[];
    if (existing) {
      const recordedAsk = await recordResponseCacheQuestionAsk({
        questionHash,
        requestType,
        embeddingReused: true,
      });
      if (!recordedAsk) return null;
      embedding = existing.embedding;
    } else {
      embedding = await getOrCreateQuestionEmbedding({
        question,
        questionHash,
        requestType,
        userId: options.userId,
        metadata,
      }, existing);
      const recordedAsk = await recordResponseCacheQuestionAsk({
        questionHash,
        requestType,
        embeddingReused: false,
      });
      if (!recordedAsk) return null;
    }

    if (existing?.canonicalQuestionId) {
      const answer = existing.answer;
      if (
        answer &&
        isFresh(answer) &&
        isCompatibleQuestion(metadata, answer)
      ) {
        const recorded = await recordResponseCacheHit({
          cacheId: answer.id,
          questionHash,
          requestType,
          similarity: 1,
          tier: "exact",
        });
        if (!recorded) return null;
        return {
          id: answer.id,
          answerText: answer.answerText,
          similarity: 1,
          tier: "exact",
        };
      }

      await recordResponseCacheMiss(questionHash, requestType);
      return null;
    }

    const nearest = await findSimilarResponseCache({
      embedding,
      threshold: CANDIDATE_THRESHOLD,
      requestType,
      metadata,
    });

    if (
      !nearest ||
      nearest.similarity < SIMILARITY_THRESHOLD ||
      !isFresh(nearest) ||
      !isCompatibleQuestion(metadata, nearest)
    ) {
      await recordResponseCacheMiss(questionHash, requestType);
      return null;
    }

    const recorded = await recordResponseCacheHit({
      cacheId: nearest.id,
      questionHash,
      requestType,
      similarity: nearest.similarity,
      tier: "semantic",
    });
    if (!recorded) return null;

    return {
      id: nearest.id,
      answerText: nearest.answerText,
      similarity: nearest.similarity,
      tier: "semantic",
    };
  } catch (error) {
    console.warn("[response-cache] lookup failed; falling through to AI", error);
    return null;
  }
}

export async function storeResponseCache(
  question: string,
  answerText: string,
  options: CacheStoreOptions = {}
): Promise<string | null> {
  if (
    !CACHE_ENABLED ||
    !isGloballyCacheableQuestion(question) ||
    !answerText.trim() ||
    answerText.length > 50_000
  ) {
    return null;
  }

  try {
    const analysis = analyzeCacheQuestion(question);
    const questionHash = hashQuestion(analysis.normalizedQuestion);
    const requestType = options.requestType ?? "chat";
    const metadata: CacheQuestionMetadata = {
      intentCategory: analysis.intentCategory,
      subject: analysis.subject,
      topic: analysis.topic,
    };
    const embedding = await getOrCreateQuestionEmbedding({
      question,
      questionHash,
      requestType,
      userId: options.userId,
      metadata,
    });

    return await storeResponseCacheAnswer({
      questionHash,
      questionText: question,
      embedding,
      answerText,
      modelUsed: options.modelUsed ?? null,
      requestType,
      expiresAt: expiresAt(),
      metadata,
    });
  } catch (error) {
    console.warn("[response-cache] store failed; answer remains available", error);
    return null;
  }
}
