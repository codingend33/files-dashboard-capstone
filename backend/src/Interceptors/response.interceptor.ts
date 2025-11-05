/**
 * Global response interceptor (ResponseInterceptor):
 * Used to standardize the structure of successful backend responses.
 *
 * <T, any>:
 *   - T is the type of the original result returned by the controller or service.
 *   - The second type is the shape of the final response sent to the client
 *     (in this case, always wrapped as { success: true, data: ... }).
 *
 * Core method: intercept
 *   - context: ExecutionContext object that provides details of the current request,
 *              including request/response, route handler, etc.
 *   - next: CallHandler that represents the next step in the request pipeline
 *           (usually the controller or service method). You decide whether to proceed.
 *   - The return value must be an Observable, as the entire pipeline is asynchronous.
 *
 * next.handle():
 *   - Proceeds to the next handler (typically the controller method).
 *   - Returns an Observable stream, which we can manipulate.
 */

import {
    Injectable,
    NestInterceptor,
    ExecutionContext,
    CallHandler,
} from '@nestjs/common';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';


@Injectable()
export class ResponseInterceptor<T> implements NestInterceptor<T, any> {
    intercept(context: ExecutionContext, next: CallHandler): Observable<any> {
        return next.handle().pipe(
            map((data) => ({
                success: true,
                data,
            })),
        );
    }
}

