// Converts HttpException (404, 403, etc.) into RpcException for TCP transport
import { ArgumentsHost, Catch, HttpException, HttpStatus } from '@nestjs/common';
import { BaseRpcExceptionFilter, RpcException } from '@nestjs/microservices';

@Catch()
export class RpcAllExceptionsFilter extends BaseRpcExceptionFilter {
  catch(exception: unknown, host: ArgumentsHost) {
    if (exception instanceof HttpException) {
      const status = exception.getStatus();
      const resp = exception.getResponse();
      const payload =
        typeof resp === 'object' && resp !== null
          ? { statusCode: status, ...(resp as object) }
          : { statusCode: status, message: resp };
      return super.catch(new RpcException(payload), host);
    }

    const message = exception instanceof Error ? exception.message : 'Internal server error';
    return super.catch(
      new RpcException({ statusCode: HttpStatus.INTERNAL_SERVER_ERROR, message }),
      host,
    );
  }
}
