import { ArgumentsHost, Catch, ExceptionFilter, HttpException, HttpStatus } from "@nestjs/common";
import { Request, Response } from "express";
import { logger } from "../../utils/logger";

@Catch()
export class GlobalExceptionFilter implements ExceptionFilter {
  catch(exception: unknown, host: ArgumentsHost) {
    const ctx = host.switchToHttp();
    const res = ctx.getResponse<Response>();
    const req = ctx.getRequest<Request>();

    const isHttpException = exception instanceof HttpException;
    const statusCode = isHttpException ? exception.getStatus() : HttpStatus.INTERNAL_SERVER_ERROR;

    const err = exception as any;

    logger.error({
      message: err?.message,
      stack: err?.stack,
      path: req.originalUrl,
      method: req.method,
    });

    let message: string;
    if (process.env.NODE_ENV === "production" && !isHttpException) {
      message = "Internal server error";
    } else if (isHttpException) {
      const response = exception.getResponse();
      message = typeof response === "string" ? response : (response as any).message ?? exception.message;
    } else {
      message = err?.message ?? "Internal server error";
    }

    res.status(statusCode).json({
      success: false,
      message,
    });
  }
}
