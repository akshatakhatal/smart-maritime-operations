import {
  ArgumentsHost,
  Catch,
  ExceptionFilter,
  HttpException,
  HttpStatus,
  Logger,
} from '@nestjs/common';
import { Request, Response } from 'express';

@Catch()
export class HttpExceptionFilter implements ExceptionFilter {
  private readonly logger = new Logger(HttpExceptionFilter.name);

  catch(exception: unknown, host: ArgumentsHost) {
    const ctx = host.switchToHttp();
    const response = ctx.getResponse<Response>();
    const request = ctx.getRequest<Request>();

    const isHttp = exception instanceof HttpException;
    const status = isHttp
      ? exception.getStatus()
      : HttpStatus.INTERNAL_SERVER_ERROR;

    const exceptionResponse = isHttp ? exception.getResponse() : null;
    const message = this.resolveMessage(exceptionResponse);

    const payload = {
      timestamp: new Date().toISOString(),
      path: request.url,
      method: request.method,
      statusCode: status,
      message,
    };

    if (status >= 500) {
      const stack = exception instanceof Error ? exception.stack : undefined;
      this.logger.error(
        `${request.method} ${request.url} -> ${status} ${message}`,
        stack,
      );
    } else {
      this.logger.warn(`${request.method} ${request.url} -> ${status} ${message}`);
    }

    response.status(status).json(payload);
  }

  private resolveMessage(exceptionResponse: unknown): string {
    if (!exceptionResponse) return 'Internal server error';

    if (typeof exceptionResponse === 'string') return exceptionResponse;

    if (typeof exceptionResponse === 'object' && exceptionResponse !== null) {
      const candidate = (exceptionResponse as { message?: unknown }).message;
      if (Array.isArray(candidate)) {
        return candidate.map((item) => String(item)).join(', ');
      }
      if (typeof candidate === 'string') {
        return candidate;
      }
    }

    return 'Request failed';
  }
}
