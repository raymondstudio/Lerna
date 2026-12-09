import { NextResponse } from "next/server";
import { z } from "zod";
import { authorizeActiveUserApi } from "@/lib/auth/require-active-user-api";
import { CourseMaterialsError, listCourseMaterialPacks } from "@/lib/repositories/course-materials";
import { generateText } from "@/lib/ai/client";
import { createCourseMaterialsPrompt, validateCourseMaterialDraft } from "@/lib/course-materials/draft";
import { OpenSourceResearchError, searchOpenReferences } from "@/lib/course-materials/wikipedia";
import { OperationError } from "@/lib/repositories/operations";
import { extractMaterialText } from "@/lib/materials/extract";
import { UPLOAD_LIMITS } from "@/lib/uploads/limits";
import { MaterialBoundaryError, readBoundedBody, validateUploadBuffer, validateUploadMetadata } from "@/lib/uploads/validation";

const uuid = z.string().uuid();
const MAX_QUESTION_FILE_TEXT_CHARS = 20_000;
const MAX_QUESTIONS = 30;
const generationSchema = z.object({ operationId: uuid }).strict();
const questionStart = /^\s*(?:(?:question|q)\s*\d{1,2}[.):]?|\d{1,2}[.):])\s+\S/i;

function splitQuestions(text: string) {
  const lines = text.replace(/\r\n?/g, "\n").split("\n");
  const starts = lines.flatMap((line, index) => questionStart.test(line) ? [index] : []);
  if (starts.length < 2) return [text.trim()];
  if (starts.length > MAX_QUESTIONS) {
    throw new MaterialBoundaryError(`This file contains more than ${MAX_QUESTIONS} numbered questions. Split it into smaller files.`, 422, "TOO_MANY_QUESTIONS");
  }

  const questions: string[] = [];
  let current = lines.slice(0, starts[0]);
  for (let index = 0; index < starts.length; index += 1) {
    if (index > 0) {
      const question = current.join("\n").trim();
      if (question) questions.push(question);
      current = [];
    }
    current.push(lines[starts[index]]);
    const nextStart = starts[index + 1] ?? lines.length;
    current.push(...lines.slice(starts[index] + 1, nextStart));
  }
  const finalQuestion = current.join("\n").trim();
  if (finalQuestion) questions.push(finalQuestion);
  return questions;
}

function failureResponse(error: unknown) {
  if (error instanceof CourseMaterialsError) {
    return NextResponse.json({ error: { code: error.code, message: error.message } }, { status: error.status });
  }
  if (error instanceof OperationError) {
    return NextResponse.json({ error: { code: "GENERATION_UNAVAILABLE", message: error.message } }, { status: error.status });
  }
  if (error instanceof OpenSourceResearchError) {
    return NextResponse.json({ error: { code: "RESEARCH_UNAVAILABLE", message: error.message } }, { status: 503 });
  }
  if (error instanceof MaterialBoundaryError) {
    return NextResponse.json({ error: { code: error.code, message: error.message } }, { status: error.status });
  }
  if (error instanceof Error && error.message === "The generated notes did not include valid citations to the selected sources.") {
    return NextResponse.json({ error: { code: "CITATION_VALIDATION_FAILED", message: error.message } }, { status: 422 });
  }
  if (error instanceof Error && error.message === "The generated notes included an unverified link. Retry to generate verified citations.") {
    return NextResponse.json({ error: { code: "UNVERIFIED_LINK", message: error.message } }, { status: 422 });
  }
  if (error instanceof Error && error.message === "The generated notes did not meet the minimum content requirements.") {
    return NextResponse.json({ error: { code: "CONTENT_VALIDATION_FAILED", message: error.message } }, { status: 422 });
  }
  if (error instanceof Error && (
    error.message === "The generated notes did not include a question coverage map."
    || error.message === "The generated notes did not map every selected question to a topic."
  )) {
    return NextResponse.json({ error: { code: "COVERAGE_VALIDATION_FAILED", message: error.message } }, { status: 422 });
  }
  console.error("[api:course-materials] generation failed", {
    errorType: error instanceof Error ? error.name : "unknown",
  });
  return NextResponse.json({
    error: { code: "GENERATION_FAILED", message: "Course materials could not be generated. Retry shortly." },
  }, { status: 503 });
}

export async function GET(request: Request) {
  const auth = await authorizeActiveUserApi();
  if (!auth.ok) return auth.response;

  const courseId = new URL(request.url).searchParams.get("courseId");
  if (!courseId || !uuid.safeParse(courseId).success) {
    return NextResponse.json({ error: { code: "INVALID_COURSE", message: "Choose a valid course." } }, { status: 400 });
  }
  try {
    const packs = await listCourseMaterialPacks(auth.user.id, courseId);
    return NextResponse.json({ data: { packs } }, { headers: { "Cache-Control": "private, no-store" } });
  } catch (error) {
    return failureResponse(error);
  }
}

export async function POST(request: Request) {
  const auth = await authorizeActiveUserApi();
  if (!auth.ok) return auth.response;
  if (!request.headers.get("content-type")?.toLowerCase().includes("multipart/form-data")) {
    return NextResponse.json({ error: { code: "QUESTION_FILE_REQUIRED", message: "Upload a past-question file to generate a study guide." } }, { status: 400 });
  }

  let payload: unknown;
  let questionFile: File | null = null;
  try {
    const bytes = await readBoundedBody(request, UPLOAD_LIMITS.requestBytes);
    const form = await new Request(request.url, {
      method: "POST",
      headers: request.headers,
      body: new Uint8Array(bytes),
    }).formData();
    const rawPayload = form.get("payload");
    if (typeof rawPayload !== "string") {
      return NextResponse.json({ error: { code: "INVALID_REQUEST", message: "The generation request is invalid." } }, { status: 400 });
    }
    if (rawPayload.length > 8_192) {
      return NextResponse.json({ error: { code: "REQUEST_TOO_LARGE", message: "The generation request is too large." } }, { status: 413 });
    }
    payload = JSON.parse(rawPayload);
    const file = form.get("questionFile");
    if (!(file instanceof File)) {
      return NextResponse.json({ error: { code: "QUESTION_FILE_REQUIRED", message: "Upload a past-question file to generate a study guide." } }, { status: 400 });
    }
    questionFile = file;
  } catch (error) {
    if (error instanceof MaterialBoundaryError) return failureResponse(error);
    return NextResponse.json({ error: { code: "INVALID_REQUEST", message: "The generation request is invalid." } }, { status: 400 });
  }

  const parsed = generationSchema.safeParse(payload);
  if (!parsed.success) {
    return NextResponse.json({ error: { code: "INVALID_REQUEST", message: "The generation request is invalid." } }, { status: 400 });
  }
  if (!questionFile) {
    return NextResponse.json({ error: { code: "QUESTION_FILE_REQUIRED", message: "Upload a past-question file to generate a study guide." } }, { status: 400 });
  }

  try {
    const metadata = validateUploadMetadata(questionFile.name, questionFile.type, questionFile.size);
    const buffer = Buffer.from(await questionFile.arrayBuffer());
    validateUploadBuffer(buffer, metadata.mimeType);
    const segments = await extractMaterialText({
      buffer,
      mimeType: metadata.mimeType,
      fileName: metadata.fileName,
      userId: auth.user.id,
      signal: request.signal,
      operationId: crypto.randomUUID(),
    });
    const extractedText = segments.map((segment) => segment.text).join("\n\n").trim();
    if (!extractedText) {
      throw new MaterialBoundaryError("No readable past questions were found in this file.", 422, "NO_READABLE_TEXT");
    }
    if (extractedText.length > MAX_QUESTION_FILE_TEXT_CHARS) {
      throw new MaterialBoundaryError("This question file is too long. Split it into smaller files and try again.", 422, "QUESTION_FILE_TOO_LONG");
    }

    const questions = splitQuestions(extractedText).map((content, index) => ({
      id: `Q${index + 1}`,
      content,
    }));
    const research = await searchOpenReferences(questions.map((question) => question.content));
    const references = research.map(({ source }) => source);
    if (!references.length) {
      throw new CourseMaterialsError(503, "NO_RESEARCH_EVIDENCE", "No relevant published references were found for these questions. Try a clearer or more complete question file.");
    }
    const evidence = research.map(({ source, excerpt }) => ({
      sourceId: source.id,
      title: source.title,
      text: excerpt,
    }));
    const result = await generateText(createCourseMaterialsPrompt({ questions, evidence }), {
      userId: auth.user.id,
      requestType: "course_materials",
      operationId: parsed.data.operationId,
      maxTokens: 8_192,
    });
    if (result.operation?.outcome === "simulated") {
      throw new CourseMaterialsError(503, "SIMULATED_OUTPUT", "Course materials require verified source-based generation. Simulated output was not saved.");
    }

    const validated = validateCourseMaterialDraft(result.text, references, questions.map((question) => question.id));
    const title = validated.content.match(/^#\s+(.+)$/m)?.[1]?.trim().slice(0, 200) || "Past-question study guide";
    return NextResponse.json({
      data: {
        draft: {
          coverageQuestionCount: questions.length,
          title,
          content: validated.content,
          sources: validated.references,
        },
      },
    }, { headers: { "Cache-Control": "private, no-store" } });
  } catch (error) {
    return failureResponse(error);
  }
}
