import { Injectable } from "@nestjs/common";
import { extractDocumentSignals } from "./extractors/document.extractor";
import { runDocumentIntelligence } from "./orchestrators/documentIntelligence.orchestrator";
import { DeclaredDocType } from "./validators/documentTypeVerifier";

@Injectable()
export class AiService {
  extractDocumentSignals(filePath: string, mimeType: string) {
    return extractDocumentSignals(filePath, mimeType);
  }

  runDocumentIntelligence(input: {
    rawText?: string;
    wordCount?: number;
    containsSensitive?: boolean;
    isBlurry?: boolean;
    possibleForgery?: boolean;
    declaredType?: DeclaredDocType;
  }) {
    return runDocumentIntelligence(input);
  }
}
