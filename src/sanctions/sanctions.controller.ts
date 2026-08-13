import { Body, Controller, Get, HttpCode, HttpStatus, Param, Post, UseGuards } from "@nestjs/common";
import { ApiCookieAuth, ApiTags } from "@nestjs/swagger";
import { Role } from "@prisma/client";
import { AuthGuard } from "../common/guards/auth.guard";
import { RolesGuard } from "../common/guards/roles.guard";
import { Roles } from "../common/decorators/roles.decorator";
import { CurrentUser } from "../common/decorators/current-user.decorator";
import { RequestUser } from "../common/types/auth-request";
import { SanctionsService } from "./sanctions.service";
import { DecideDocumentDto } from "./dto/decide-document.dto";

@ApiTags("Sanctions")
@ApiCookieAuth()
@UseGuards(AuthGuard, RolesGuard)
@Roles(Role.SANCTION_MANAGER, Role.ADMIN)
@Controller("sanctions")
export class SanctionsController {
  constructor(private sanctionsService: SanctionsService) {}

  @Get("queue")
  getQueue() {
    return this.sanctionsService.getQueue();
  }

  @Post("documents/:id/decision")
  @HttpCode(HttpStatus.CREATED)
  decide(@CurrentUser() user: RequestUser, @Param("id") id: string, @Body() dto: DecideDocumentDto) {
    return this.sanctionsService.decide(Number(id), user.userId, dto);
  }
}
