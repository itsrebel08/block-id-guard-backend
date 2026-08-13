import { CanActivate, ExecutionContext, Injectable, UnauthorizedException } from "@nestjs/common";
import jwt from "jsonwebtoken";
import { AuthRequest, RequestUser } from "../types/auth-request";

@Injectable()
export class AuthGuard implements CanActivate {
  canActivate(context: ExecutionContext): boolean {
    const req = context.switchToHttp().getRequest<AuthRequest>();
    const token = req.cookies?.token;

    if (!token) {
      throw new UnauthorizedException("Unauthorized: No token");
    }

    try {
      req.user = jwt.verify(token, process.env.JWT_SECRET!) as RequestUser;
      return true;
    } catch {
      throw new UnauthorizedException("Unauthorized: Invalid token");
    }
  }
}
