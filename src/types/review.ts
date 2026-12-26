export interface ApprovedStudentReview {
  name: string;
  department: string;
  semester: string;
  rating: number;
  review: string;
  avatarId: string;
}

export type ReviewDepartment = "CSE" | "CSE-AI" | "CSE-CS";

export type ReviewSemester =
  | "1st Semester"
  | "2nd Semester"
  | "3rd Semester"
  | "4th Semester"
  | "5th Semester"
  | "6th Semester"
  | "7th Semester"
  | "8th Semester";

export interface StudentReviewSubmissionInput {
  name: string;
  department: string;
  semester: string;
  rating: number;
  review: string;
  orderReference?: string;
  consent: boolean;
  /** Anti-spam honeypot field — must remain empty for real users. */
  website?: string;
  /** Client-generated idempotency key for duplicate-submission protection. */
  submissionId?: string;
}

export interface ReviewSubmissionValidationResult {
  isValid: boolean;
  errors: Partial<
    Record<
      "name" | "department" | "semester" | "rating" | "review" | "orderReference" | "consent",
      string
    >
  >;
}

export type ReviewsFetchResult =
  | { ok: true; reviews: ApprovedStudentReview[] }
  | { ok: false; reason: "NETWORK_ERROR" | "INVALID_RESPONSE"; message: string };

export type ReviewSubmitResult =
  | { ok: true; message: string }
  | {
      ok: false;
      reason:
        | "VALIDATION_ERROR"
        | "DUPLICATE_SUBMISSION"
        | "RATE_LIMITED"
        | "SERVICE_UNAVAILABLE"
        | "INVALID_RESPONSE"
        | "NETWORK_ERROR";
      message: string;
    };
