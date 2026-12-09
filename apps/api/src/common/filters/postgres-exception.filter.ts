import {
  ArgumentsHost,
  Catch,
  ExceptionFilter,
  HttpException,
  HttpStatus,
} from '@nestjs/common';

interface DriverErrorLike {
  code?: string;
  detail?: string;
  constraint?: string;
  message?: string;
}

@Catch()
export class PostgresExceptionFilter implements ExceptionFilter {
  catch(exception: unknown, host: ArgumentsHost): void {
    const ctx = host.switchToHttp();
    const response = ctx.getResponse();
    const request = ctx.getRequest();
    const path = request?.url ?? '';

    if (exception instanceof HttpException) {
      const status = exception.getStatus();
      const body = exception.getResponse();
      if (typeof body === 'string') {
        response.status(status).json({
          statusCode: status,
          message: body,
          path,
        });
        return;
      }
      response.status(status).json({
        ...(body as Record<string, unknown>),
        statusCode:
          typeof (body as { statusCode?: unknown }).statusCode === 'number'
            ? (body as { statusCode: number }).statusCode
            : status,
      });
      return;
    }

    if (exception instanceof SyntaxError && 'status' in exception) {
      response.status(HttpStatus.BAD_REQUEST).json({
        statusCode: HttpStatus.BAD_REQUEST,
        code: 'INVALID_JSON_BODY',
        message: 'Nội dung JSON trong request body không hợp lệ.',
        path,
      });
      return;
    }

    const driverError = this.extractDriverError(exception);
    if (driverError?.code === '22P02') {
      response.status(HttpStatus.BAD_REQUEST).json({
        statusCode: HttpStatus.BAD_REQUEST,
        code: 'INVALID_IDENTIFIER_FORMAT',
        message: 'Mã định danh (UUID) hoặc kiểu dữ liệu đầu vào không hợp lệ.',
        path,
      });
      return;
    }

    if (driverError?.code === '23505') {
      response.status(HttpStatus.CONFLICT).json({
        statusCode: HttpStatus.CONFLICT,
        code: 'UNIQUE_CONSTRAINT_VIOLATION',
        message: 'Dữ liệu bị trùng lặp ràng buộc duy nhất trong cơ sở dữ liệu.',
        path,
      });
      return;
    }

    if (driverError?.code === '23503') {
      response.status(HttpStatus.BAD_REQUEST).json({
        statusCode: HttpStatus.BAD_REQUEST,
        code: 'FOREIGN_KEY_VIOLATION',
        message: 'Dữ liệu tham chiếu liên kết không tồn tại hoặc không hợp lệ.',
        path,
      });
      return;
    }

    if (driverError?.code === '22001' || driverError?.code === '22003') {
      response.status(HttpStatus.BAD_REQUEST).json({
        statusCode: HttpStatus.BAD_REQUEST,
        code: 'VALUE_OUT_OF_RANGE',
        message: 'Giá trị đầu vào vượt quá giới hạn độ dài hoặc phạm vi cho phép.',
        path,
      });
      return;
    }

    const message =
      exception instanceof Error ? exception.message : String(exception);
    console.error(`[LabOdc Unhandled Error] ${request?.method ?? ''} ${path}:`, exception);

    response.status(HttpStatus.INTERNAL_SERVER_ERROR).json({
      statusCode: HttpStatus.INTERNAL_SERVER_ERROR,
      code: 'INTERNAL_SERVER_ERROR',
      message:
        process.env.NODE_ENV === 'production'
          ? 'Đã xảy ra lỗi hệ thống nội bộ.'
          : message,
      path,
    });
  }

  private extractDriverError(exception: unknown): DriverErrorLike | null {
    if (typeof exception !== 'object' || exception === null) return null;
    const candidate = exception as {
      code?: string;
      driverError?: DriverErrorLike;
      message?: string;
    };
    if (candidate.driverError && typeof candidate.driverError === 'object') {
      return candidate.driverError;
    }
    if (candidate.code) {
      return candidate;
    }
    return null;
  }
}
