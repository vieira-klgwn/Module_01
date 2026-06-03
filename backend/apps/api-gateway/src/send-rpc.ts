import { HttpException, HttpStatus } from '@nestjs/common';
import { ClientProxy } from '@nestjs/microservices';
import { firstValueFrom } from 'rxjs';

function extractRpcError(err: any): { status: number; message: string } {
  // NestJS TCP client error shapes vary by version
  const candidates = [err?.message, err?.error, err];
  for (const c of candidates) {
    if (c && typeof c === 'object' && typeof c.statusCode === 'number') {
      const msg = c.message;
      return {
        status: c.statusCode,
        message: Array.isArray(msg) ? msg.join(', ') : String(msg ?? 'Error'),
      };
    }
  }
  if (typeof err?.message === 'string') {
    return { status: HttpStatus.INTERNAL_SERVER_ERROR, message: err.message };
  }
  return { status: HttpStatus.INTERNAL_SERVER_ERROR, message: 'Internal server error' };
}

/** Forward TCP microservice calls and map RpcException to HTTP errors */
export async function sendRpc<T>(client: ClientProxy, pattern: string, data?: unknown): Promise<T> {
  try {
    return await firstValueFrom(client.send(pattern, data));
  } catch (err: any) {
    const { status, message } = extractRpcError(err);
    throw new HttpException(message, status);
  }
}
