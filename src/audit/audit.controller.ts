import { Controller, Get, UseGuards } from "@nestjs/common";
import { ApiCookieAuth, ApiTags } from "@nestjs/swagger";
import { Role } from "@prisma/client";
import { AuthGuard } from "../common/guards/auth.guard";
import { RolesGuard } from "../common/guards/roles.guard";
import { Roles } from "../common/decorators/roles.decorator";
import { AuditService } from "./audit.service";

@ApiTags("Audit")
@ApiCookieAuth()
@UseGuards(AuthGuard, RolesGuard)
@Roles(Role.ADMIN)
@Controller("audit")
export class AuditController {
  constructor(private auditService: AuditService) {}

  @Get()
  list() {
    return this.auditService.listRecent(100);
  }
}
