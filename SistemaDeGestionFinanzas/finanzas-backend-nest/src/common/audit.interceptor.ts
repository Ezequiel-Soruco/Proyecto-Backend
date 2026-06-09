import { CallHandler, ExecutionContext, Injectable, NestInterceptor } from '@nestjs/common';
import { Observable } from 'rxjs';
import { requestContext } from './request-context';

@Injectable()
export class AuditInterceptor implements NestInterceptor {
    intercept(context: ExecutionContext, next: CallHandler): Observable<any> {
        const request = context.switchToHttp().getRequest();
        // In NestJS, Guards (like JwtAuthGuard) run before Interceptors.
        // So if the route is protected, request.user will already contain the parsed JWT payload.
        const userId = request.user?.id_usuario || null;

        return new Observable((subscriber) => {
            // Run the next request handlers within the async local storage context
            requestContext.run({ userId }, () => {
                const subscription = next.handle().subscribe({
                    next: (value) => subscriber.next(value),
                    error: (err) => subscriber.error(err),
                    complete: () => subscriber.complete()
                });
                return () => subscription.unsubscribe();
            });
        });
    }
}
