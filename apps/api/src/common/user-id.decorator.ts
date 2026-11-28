import { createParamDecorator, ExecutionContext } from '@nestjs/common';

/** Extrai o userId injetado pelo AuthGuard. */
export const UserId = createParamDecorator(
  (_data: unknown, ctx: ExecutionContext): string => {
    return ctx.switchToHttp().getRequest().userId;
  },
);
