import { BadRequestException, Injectable, NotFoundException } from "@nestjs/common";
import { DocumentStatus, SanctionDecisionType } from "@prisma/client";
import { PrismaService } from "../prisma/prisma.service";
import { AuditService } from "../audit/audit.service";
import { DecideDocumentDto } from "./dto/decide-document.dto";

@Injectable()
export class SanctionsService {
  constructor(private prisma: PrismaService, private auditService: AuditService) {}

  getQueue() {
    return this.prisma.document.findMany({
      include: {
        riskSnapshot: true,
        aiExtraction: {
          select: {
            wordCount: true,
            containsSensitive: true,
            detectedKeywords: true,
            isBlurry: true,
            possibleForgery: true,
          },
        },
        sanctionDecisions: {
          orderBy: { createdAt: "desc" },
          take: 1,
          select: {
            decision: true,
            reason: true,
            createdAt: true,
            decidedBy: { select: { email: true } },
          },
        },
        owner: { select: { email: true } },
      },
      orderBy: { createdAt: "desc" },
    });
  }

  async decide(documentId: number, decidedById: number, dto: DecideDocumentDto) {
    if (!Number.isInteger(documentId)) {
      throw new BadRequestException("Invalid document ID");
    }

    const document = await this.prisma.document.findUnique({ where: { id: documentId } });
    if (!document) {
      throw new NotFoundException("Document not found");
    }

    let newStatus: DocumentStatus;
    switch (dto.decision) {
      case SanctionDecisionType.APPROVE:
        newStatus = DocumentStatus.APPROVED;
        break;
      case SanctionDecisionType.REJECT:
        newStatus = DocumentStatus.REJECTED;
        break;
      case SanctionDecisionType.FLAG:
        newStatus = DocumentStatus.FLAGGED;
        break;
      default:
        throw new BadRequestException("Invalid sanction decision");
    }

    const result = await this.prisma.$transaction(async (tx) => {
      const sanctionDecision = await tx.sanctionDecision.create({
        data: {
          documentId,
          decision: dto.decision,
          reason: dto.reason,
          decidedById,
        },
      });

      const updatedDocument = await tx.document.update({
        where: { id: documentId },
        data: { status: newStatus },
      });

      return { sanctionDecision, updatedDocument };
    });

    await this.auditService.write({
      action: "SANCTION_DECISION_MADE",
      userId: decidedById,
      payload: {
        documentId,
        decision: dto.decision,
        reason: dto.reason,
        previousStatus: document.status,
        newStatus,
      },
    });

    return { decision: result.sanctionDecision, documentStatus: result.updatedDocument.status };
  }
}
