import { Injectable } from '@nestjs/common';
import { EventType } from '@hackai/shared';
import { Prisma } from '@prisma/client';
import { PrismaService } from './prisma.service';

export interface LogEventInput {
  userId?: string | null;
  phone?: string | null;
  type: EventType | string;
  payload?: Record<string, unknown>;
}

/**
 * Log geral de eventos — tabela `events`.
 */
@Injectable()
export class EventsService {
  constructor(private readonly prisma: PrismaService) {}

  async log(input: LogEventInput) {
    return this.prisma.event.create({
      data: {
        userId: input.userId ?? null,
        phone: input.phone ?? null,
        type: input.type,
        payload: input.payload as Prisma.InputJsonValue | undefined,
      },
    });
  }
}
