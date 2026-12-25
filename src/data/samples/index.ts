import type { SubjectSampleCopy } from "@/types/sample";
import { CSE_SAMPLES } from "./cse";
import { CSE_CS_SAMPLES } from "./cse-cs";
import { CSE_AI_SAMPLES } from "./cse-ai";

export const SUBJECT_SAMPLES: SubjectSampleCopy[] = [
  ...CSE_SAMPLES,
  ...CSE_CS_SAMPLES,
  ...CSE_AI_SAMPLES,
];

const SAMPLE_BY_SUBJECT_ID = new Map<string, SubjectSampleCopy>(
  SUBJECT_SAMPLES.map((sample) => [sample.subjectId, sample])
);

export function getSampleBySubjectId(
  subjectId: string
): SubjectSampleCopy | undefined {
  return SAMPLE_BY_SUBJECT_ID.get(subjectId);
}
