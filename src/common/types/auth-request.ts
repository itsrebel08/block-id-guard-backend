import { Request } from "express";
import { Role } from "@prisma/client";

export interface RequestUser {
  userId: number;
  role: Role;
}

export interface AuthRequest extends Request {
  user?: RequestUser;
}
