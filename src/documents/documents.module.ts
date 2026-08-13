import { Module } from "@nestjs/common";
import { DocumentsController } from "./documents.controller";
import { DocumentsService } from "./documents.service";
import { AiModule } from "../ai/ai.module";
import { SecurityModule } from "../security/security.module";
import { AuditModule } from "../audit/audit.module";

@Module({
  imports: [AiModule, SecurityModule, AuditModule],
  controllers: [DocumentsController],
  providers: [DocumentsService],
})
export class DocumentsModule {}
