/**
 * GlobalExceptionFilter:
 * Used to catch all unhandled exceptions in the application
 * and format them into a standardized JSON response.
 */

import {
    ExceptionFilter,
    Catch,
    ArgumentsHost,
    HttpException,
    HttpStatus,
} from '@nestjs/common';
import { Request, Response } from 'express';


@Catch()
export class GlobalExceptionFilter implements ExceptionFilter {

    catch(exception: unknown, host: ArgumentsHost) {
        const ctx = host.switchToHttp();
        const res = ctx.getResponse<Response>();
        const req = ctx.getRequest<Request>();
        const status = exception instanceof HttpException
            ? exception.getStatus()
            : HttpStatus.INTERNAL_SERVER_ERROR;
        /**
         * Extract the error message:
         * If it's an HttpException:
         *   - If getResponse() returns a string, use it directly as the message
         *   - If it's an object (e.g., { message: 'User not found' }),
         *     try to extract the .message field
         *   - If .message doesn't exist, fallback to exception.message
         *
         * If it's not an HttpException:
         *   - Try to get the .message property from the raw exception
         *   - If that fails, fallback to "Internal server error"
         */
        const message = exception instanceof HttpException
            ? (typeof exception.getResponse() === 'string'
                ? exception.getResponse()
                : (exception.getResponse() as any)?.message || exception.message)
            : (exception as any)?.message || 'Internal server error';
        res.status(status).json({
            success: false,
            statusCode: status,
            message,
            timestamp: new Date().toISOString(),
            path: req.url,
        });
    }
}

