import type { DepartmentLabel, DomainId, SemesterNumber } from "./academic";
import type { CatalogProduct, ProductType } from "./product";

export interface CartStorageItem {
  productId: string;
  addedAt: string;
}

export interface CartLineItem {
  productId: string;
  addedAt: string;
  product: CatalogProduct;
  quantity: 1;
  unitPrice: number;
}

export interface CartConflictNotice {
  type:
    | "removed_unknown"
    | "removed_unavailable"
    | "removed_duplicate"
    | "covered_by_package"
    | "replaced_by_package";
  message: string;
  productId?: string;
}

export interface ReconciledCart {
  items: CartLineItem[];
  itemCount: number;
  subtotal: number;
  total: number;
  notices: CartConflictNotice[];
  coveredIndividualSubjectCount: number;
  /** Sum of individual ₹29 equivalents covered inside packages or individual lines */
  individualEquivalentTotal: number;
  /** Positive savings compared to buying every included subject individually */
  netSavings: number;
}

export interface CustomerFormData {
  fullName: string;
  semester: SemesterNumber | "";
  academicYear: string;
  mobileNumber: string;
  email: string;
  department: DepartmentLabel | "";
  utr: string;
}

export interface FormValidationErrors {
  fullName?: string;
  semester?: string;
  academicYear?: string;
  mobileNumber?: string;
  email?: string;
  department?: string;
  utr?: string;
}

export interface OrderLineSnapshot {
  productId: string;
  title: string;
  type: ProductType;
  department: DepartmentLabel;
  semester: SemesterNumber;
  price: number;
  subjectNames: string[];
  paperCodes: string[];
}

export interface OrderSubmissionPayload {
  orderReference: string;
  fullName: string;
  semester: string;
  academicYear: string;
  mobileNumber: string;
  email: string;
  department: DepartmentLabel;
  productType: string;
  selectedSubjects: string;
  paperCodes: string;
  totalAmount: number;
  paymentMethod: string;
  utr: string;
  paymentStatus: "Pending Verification";
  deliveryStatus: "Pending";
  submittedAt: string;
}

export type OrderStatus =
  | "Submitted"
  | "Under Verification"
  | "Delivered"
  | "Completed"
  | "Rejected";

export type PaymentStatus = "Pending Verification" | "Verified" | "Rejected";

export type DeliveryStatus = "Pending" | "Processing" | "Delivered";

export interface StoredOrderConfirmation {
  orderReference: string;
  customer: Omit<CustomerFormData, "utr">;
  utr: string;
  items: OrderLineSnapshot[];
  totalAmount: number;
  productTypeSummary: string;
  selectedSubjectsSummary: string;
  paperCodesSummary: string;
  submittedAt: string;
  orderStatus?: OrderStatus;
  paymentStatus: PaymentStatus;
  deliveryStatus: DeliveryStatus;
  /** Honest client-side transport indicator */
  submissionMode: "no_cors_opaque";
  domainId?: DomainId;
}

export type GoogleFormsSubmissionResult =
  | {
      ok: true;
      mode: "no_cors_opaque";
      orderReference: string;
      message: string;
    }
  | {
      ok: false;
      reason: "NOT_CONFIGURED" | "DUPLICATE_SUBMISSION" | "NETWORK_ERROR" | "INVALID_PAYLOAD";
      message: string;
      missingKeys?: string[];
    };
