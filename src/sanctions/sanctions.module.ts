import { Module } from "@nestjs/common";
import { SanctionsController } from "./sanctions.controller";
import { SanctionsService } from "./sanctions.service";
import { AuditModule } from "../audit/audit.module";

@Module({
  imports: [AuditModule],
  controllers: [SanctionsController],
  providers: [SanctionsService],
})
export class SanctionsModule {}
