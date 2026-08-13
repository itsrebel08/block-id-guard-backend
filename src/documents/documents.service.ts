import { BadRequestException, Injectable, NotFoundException } from "@nestjs/common";
import * as fs from "fs";
import * as path from "path";
import { PrismaService } from "../prisma/prisma.service";
import { AiService } from "../ai/ai.service";
import { SecurityService } from "../security/security.service";
import { AuditService } from "../audit/audit.service";
import { CreateDocumentDto } from "./dto/create-document.dto";
import { DeclaredDocType } from "../ai/validators/documentTypeVerifier";

const VALID_DOC_TYPES: DeclaredDocType[] = [
  "AADHAAR",
  "PAN",
  "ELECTRICITY_BILL",
  "WATER_BILL",
  "BANK_STATEMENT",
  "SALARY_SLIP",
  "OTHER",
];

@Injectable()
export class DocumentsService {
  constructor(
    private prisma: PrismaService,
    private aiService: AiService,
    private securityService: SecurityService,
    private auditService: AuditService
  ) {}

  create(ownerId: number, dto: CreateDocumentDto) {
    return this.prisma.document.create({
      data: { title: dto.title, content: dto.content, ownerId },
    });
  }

  async findAll(ownerId: number, page: number, limit: number) {
    const safePage = Math.max(page || 1, 1);
    const safeLimit = Math.min(limit || 20, 100);
    const skip = (safePage - 1) * safeLimit;

    const documents = await this.prisma.document.findMany({
      where: { ownerId },
      orderBy: { createdAt: "desc" },
      skip,
      take: safeLimit,
    });

    return { page: safePage, limit: safeLimit, count: documents.length, documents };
  }

  async findOne(ownerId: number, id: number) {
    if (!Number.isInteger(id)) {
      throw new BadRequestException("Invalid document ID");
    }

    const document = await this.prisma.document.findFirst({
      where: { id, ownerId },
    });

    if (!document) {
      throw new NotFoundException("Document not found");
    }

    return document;
  }

  async getFileForDownload(ownerId: number, id: number) {
    if (!Number.isInteger(id)) {
      throw new BadRequestException("Invalid document ID");
    }

    const document = await this.prisma.document.findFirst({
      where: { id, ownerId },
    });

    if (!document || !document.filePath) {
      throw new NotFoundException("File not found");
    }

    const absolutePath = path.join(process.cwd(), document.filePath);

    if (!fs.existsSync(absolutePath)) {
      throw new NotFoundException("File missing on server");
    }

    return {
      absolutePath,
      fileType: document.fileType || "application/octet-stream",
      fileName: path.basename(absolutePath),
    };
  }

  async upload(
    ownerId: number,
    file: Express.Multer.File,
    dto: { title?: string; description?: string; documentType?: string },
    ip: string,
    userAgent?: string
  ) {
    const declaredType: DeclaredDocType = VALID_DOC_TYPES.includes(dto.documentType as DeclaredDocType)
      ? (dto.documentType as DeclaredDocType)
      : "OTHER";

    const document = await this.prisma.document.create({
      data: {
        title: dto.title || file.originalname,
        content: dto.description || "Uploaded document",
        filePath: `/uploads/${file.filename}`,
        fileType: file.mimetype,
        ownerId,
      },
    });

    const absolutePath = path.resolve(process.cwd(), "uploads", file.filename);
    const extraction = await this.aiService.extractDocumentSignals(absolutePath, file.mimetype);

    await this.prisma.documentAIExtraction.create({
      data: {
        documentId: document.id,
        rawText: extraction.text?.rawText ?? null,
        wordCount: extraction.text?.wordCount ?? null,
        containsSensitive: extraction.text?.containsSensitiveTerms ?? false,
        detectedKeywords: extraction.text?.detectedKeywords ?? [],
        isBlurry: extraction.image?.isBlurry ?? null,
        possibleForgery: extraction.image?.possibleForgery ?? null,
        imageNotes: extraction.image?.notes ?? [],
      },
    });

    const intelligence = this.aiService.runDocumentIntelligence({
      rawText: extraction.text?.rawText ?? "",
      wordCount: extraction.text?.wordCount ?? 0,
      containsSensitive: extraction.text?.containsSensitiveTerms ?? false,
      isBlurry: extraction.image?.isBlurry,
      possibleForgery: extraction.image?.possibleForgery,
      declaredType,
    });

    await this.securityService.evaluateDocumentRisk({
      documentId: document.id,
      userId: ownerId,
      ip,
      userAgent,
      documentIntelligence: {
        isDummy: intelligence.isDummy,
        suspectedForgery: intelligence.suspectedForgery,
        documentType: intelligence.documentType,
        wordCount: extraction.text?.wordCount,
        containsSensitive: extraction.text?.containsSensitiveTerms,
        isBlurry: extraction.image?.isBlurry,
        typeVerification: intelligence.typeVerification,
      },
    });

    await this.auditService.write({
      action: "DOCUMENT_UPLOADED",
      userId: ownerId,
      payload: { documentId: document.id, declaredType },
    });

    return { document, intelligence };
  }
}
