import { Body, Controller, Get, HttpCode, HttpStatus, Param, Post, UseGuards } from "@nestjs/common";
import { ApiCookieAuth, ApiTags } from "@nestjs/swagger";
import { Role } from "@prisma/client";
import { AuthGuard } from "../common/guards/auth.guard";
import { RolesGuard } from "../common/guards/roles.guard";
import { Roles } from "../common/decorators/roles.decorator";
import { AdminService } from "./admin.service";
import { CreateSanctionManagerDto } from "./dto/create-sanction-manager.dto";

@ApiTags("Admin")
@ApiCookieAuth()
@UseGuards(AuthGuard, RolesGuard)
@Roles(Role.ADMIN)
@Controller("admin")
export class AdminController {
  constructor(private adminService: AdminService) {}

  @Get("users")
  getAllUsers() {
    return this.adminService.getAllUsers();
  }

  @Get("users/:id")
  getUserById(@Param("id") id: string) {
    return this.adminService.getUserById(Number(id));
  }

  @Post("sanction-managers")
  @HttpCode(HttpStatus.CREATED)
  createSanctionManager(@Body() dto: CreateSanctionManagerDto) {
    return this.adminService.createSanctionManager(dto);
  }

  @Get("dashboard")
  getDashboard() {
    return this.adminService.getDashboard();
  }
}
