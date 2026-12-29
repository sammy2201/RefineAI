CREATE TYPE "EvaluationRating" AS ENUM ('CORRECT', 'PARTIALLY_CORRECT', 'INCORRECT', 'INCOMPLETE', 'MISLEADING');
CREATE TYPE "RevisionType" AS ENUM ('HUMAN_CORRECTION');

CREATE TABLE "AIResponse" (
    "id" TEXT NOT NULL,
    "prompt" TEXT NOT NULL,
    "generatedContent" TEXT NOT NULL,
    "model" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    CONSTRAINT "AIResponse_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "HumanEvaluation" (
    "id" TEXT NOT NULL,
    "aiResponseId" TEXT NOT NULL,
    "rating" "EvaluationRating" NOT NULL,
    "feedback" TEXT NOT NULL,
    "correctedContent" TEXT,
    "reviewedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "HumanEvaluation_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "ResponseRevision" (
    "id" TEXT NOT NULL,
    "aiResponseId" TEXT NOT NULL,
    "originalContent" TEXT NOT NULL,
    "revisedContent" TEXT NOT NULL,
    "revisionType" "RevisionType" NOT NULL DEFAULT 'HUMAN_CORRECTION',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "ResponseRevision_pkey" PRIMARY KEY ("id")
);

CREATE INDEX "AIResponse_createdAt_idx" ON "AIResponse"("createdAt");
CREATE INDEX "AIResponse_model_idx" ON "AIResponse"("model");
CREATE INDEX "HumanEvaluation_aiResponseId_reviewedAt_idx" ON "HumanEvaluation"("aiResponseId", "reviewedAt");
CREATE INDEX "HumanEvaluation_rating_idx" ON "HumanEvaluation"("rating");
CREATE INDEX "HumanEvaluation_reviewedAt_idx" ON "HumanEvaluation"("reviewedAt");
CREATE INDEX "ResponseRevision_aiResponseId_createdAt_idx" ON "ResponseRevision"("aiResponseId", "createdAt");
CREATE INDEX "ResponseRevision_createdAt_idx" ON "ResponseRevision"("createdAt");

ALTER TABLE "HumanEvaluation" ADD CONSTRAINT "HumanEvaluation_aiResponseId_fkey"
FOREIGN KEY ("aiResponseId") REFERENCES "AIResponse"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "ResponseRevision" ADD CONSTRAINT "ResponseRevision_aiResponseId_fkey"
FOREIGN KEY ("aiResponseId") REFERENCES "AIResponse"("id") ON DELETE CASCADE ON UPDATE CASCADE;
