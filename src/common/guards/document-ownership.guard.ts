import { CanActivate, ExecutionContext, ForbiddenException, Injectable, UnauthorizedException } from "@nestjs/common";
import { PrismaService } from "../../prisma/prisma.service";
import { AuthRequest } from "../types/auth-request";

@Injectable()
export class DocumentOwnershipGuard implements CanActivate {
  constructor(private prisma: PrismaService) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const req = context.switchToHttp().getRequest<AuthRequest>();

    if (!req.user) {
      throw new UnauthorizedException("Unauthorized");
    }

    const resourceId = Number(req.params.id);

    const record = await this.prisma.document.findUnique({
      where: { id: resourceId },
      select: { ownerId: true },
    });

    if (!record || record.ownerId !== req.user.userId) {
      throw new ForbiddenException("Forbidden");
    }

    return true;
  }
}
