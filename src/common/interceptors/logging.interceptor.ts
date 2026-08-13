import { CallHandler, ExecutionContext, Injectable, NestInterceptor } from "@nestjs/common";
import { Request, Response } from "express";
import { tap } from "rxjs";
import { logger } from "../../utils/logger";

@Injectable()
export class LoggingInterceptor implements NestInterceptor {
  intercept(context: ExecutionContext, next: CallHandler) {
    const req = context.switchToHttp().getRequest<Request>();
    const res = context.switchToHttp().getResponse<Response>();
    const start = Date.now();

    return next.handle().pipe(
      tap(() => {
        logger.info({
          method: req.method,
          path: req.originalUrl,
          status: res.statusCode,
          duration: `${Date.now() - start}ms`,
          ip: req.ip,
        });
      })
    );
  }
}
