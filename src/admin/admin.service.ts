import { ConflictException, Injectable, NotFoundException } from "@nestjs/common";
import bcrypt from "bcrypt";
import { Role } from "@prisma/client";
import { PrismaService } from "../prisma/prisma.service";
import { CreateSanctionManagerDto } from "./dto/create-sanction-manager.dto";

@Injectable()
export class AdminService {
  constructor(private prisma: PrismaService) {}

  getAllUsers() {
    return this.prisma.user.findMany({
      select: { id: true, email: true, role: true, createdAt: true },
    });
  }

  async getUserById(id: number) {
    const user = await this.prisma.user.findUnique({
      where: { id },
      select: { id: true, email: true, role: true, createdAt: true },
    });

    if (!user) {
      throw new NotFoundException("User not found");
    }

    return user;
  }

  async createSanctionManager(dto: CreateSanctionManagerDto) {
    const existingUser = await this.prisma.user.findUnique({ where: { email: dto.email } });
    if (existingUser) {
      throw new ConflictException("User already exists");
    }

    const hashedPassword = await bcrypt.hash(dto.password, 12);

    return this.prisma.user.create({
      data: { email: dto.email, password: hashedPassword, role: Role.SANCTION_MANAGER },
      select: { id: true, email: true, role: true, createdAt: true },
    });
  }

  async getDashboard() {
    const [users, documents, sanctions, auditLogs] = await Promise.all([
      this.prisma.user.findMany({
        select: {
          id: true,
          email: true,
          role: true,
          createdAt: true,
          _count: { select: { documents: true, decisions: true } },
        },
        orderBy: { createdAt: "desc" },
      }),
      this.prisma.document.findMany({
        select: {
          id: true,
          title: true,
          status: true,
          createdAt: true,
          owner: { select: { id: true, email: true, role: true } },
          riskSnapshot: { select: { riskLevel: true, riskScore: true } },
        },
        orderBy: { createdAt: "desc" },
      }),
      this.prisma.sanctionDecision.findMany({
        select: {
          id: true,
          decision: true,
          reason: true,
          createdAt: true,
          decidedBy: { select: { id: true, email: true } },
          document: { select: { id: true, title: true } },
        },
        orderBy: { createdAt: "desc" },
      }),
      this.prisma.auditLog.findMany({
        select: {
          id: true,
          action: true,
          timestamp: true,
          user: { select: { email: true, role: true } },
        },
        orderBy: { timestamp: "desc" },
        take: 50,
      }),
    ]);

    return { users, documents, sanctions, auditLogs };
  }
}
