import { Injectable } from "@nestjs/common";
import { evaluateDocumentRisk } from "./orchestrator/documentRisk.orchestrator";
import { TypeVerificationResult } from "../ai/validators/documentTypeVerifier";

type EvaluateInput = {
  documentId: number;
  userId?: number;
  ip: string;
  userAgent?: string;
  documentIntelligence?: {
    isDummy: boolean;
    suspectedForgery: boolean;
    documentType: string;
    wordCount?: number;
    containsSensitive?: boolean;
    isBlurry?: boolean;
    typeVerification?: TypeVerificationResult;
  };
};

@Injectable()
export class SecurityService {
  evaluateDocumentRisk(input: EvaluateInput) {
    return evaluateDocumentRisk(input);
  }
}
