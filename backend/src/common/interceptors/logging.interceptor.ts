import {
  Injectable,
  NestInterceptor,
  ExecutionContext,
  CallHandler,
  Logger,
} from '@nestjs/common';
import { Observable } from 'rxjs';
import { tap } from 'rxjs/operators';
import { v4 as uuidv4 } from 'uuid';

@Injectable()
export class LoggingInterceptor implements NestInterceptor {
  private readonly logger = new Logger(LoggingInterceptor.name);

  intercept(context: ExecutionContext, next: CallHandler): Observable<any> {
    const request = context.switchToHttp().getRequest();
    const { method, url, body } = request;
    const traceId = uuidv4();
    request.traceId = traceId;

    const now = Date.now();

    this.logger.log(
      JSON.stringify({
        traceId,
        method,
        url,
        body: this.sanitizeBody(body),
        timestamp: new Date().toISOString(),
      }),
    );

    return next.handle().pipe(
      tap({
        next: () => {
          const responseTime = Date.now() - now;
          this.logger.log(
            JSON.stringify({
              traceId,
              method,
              url,
              responseTime: `${responseTime}ms`,
              status: 'success',
            }),
          );
        },
        error: (error) => {
          const responseTime = Date.now() - now;
          this.logger.error(
            JSON.stringify({
              traceId,
              method,
              url,
              responseTime: `${responseTime}ms`,
              status: 'error',
              error: error.message,
            }),
          );
        },
      }),
    );
  }

  private sanitizeBody(body: any): any {
    if (!body) return body;
    const sanitized = { ...body };
    const sensitiveFields = ['password', 'token', 'secret'];
    sensitiveFields.forEach((field) => {
      if (sanitized[field]) {
        sanitized[field] = '***REDACTED***';
      }
    });
    return sanitized;
  }
}
