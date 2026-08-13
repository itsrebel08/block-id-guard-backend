import { Injectable } from "@nestjs/common";
import { PrismaService } from "../prisma/prisma.service";
import { writeAuditLog } from "../utils/audit.util";

@Injectable()
export class AuditService {
  constructor(private prisma: PrismaService) {}

  write(input: { action: string; payload: any; userId?: number }) {
    return writeAuditLog(input);
  }

  listRecent(take = 100) {
    return this.prisma.auditLog.findMany({
      orderBy: { timestamp: "desc" },
      take,
    });
  }
}
