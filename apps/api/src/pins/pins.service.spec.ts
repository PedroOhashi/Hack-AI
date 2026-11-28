import { ConfigService } from '@nestjs/config';
import { BadRequestException, HttpException } from '@nestjs/common';
import { EventType } from '@hackai/shared';
import * as bcrypt from 'bcryptjs';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { PinsService } from './pins.service';

function makeConfig(values: Record<string, string> = {}) {
  return {
    get: (key: string) => values[key],
    getOrThrow: (key: string) => {
      const v = values[key];
      if (v === undefined) throw new Error(`missing ${key}`);
      return v;
    },
  } as unknown as ConfigService;
}

describe('PinsService', () => {
  let prisma: any;
  let events: { log: ReturnType<typeof vi.fn> };
  let service: PinsService;
  let pinsRow: any;

  beforeEach(() => {
    pinsRow = null;
    prisma = {
      userPins: {
        findUnique: vi.fn(async () => pinsRow),
        upsert: vi.fn(async ({ create }: any) => {
          pinsRow = { ...create, failedAttempts: 0, lockedUntil: null };
          return pinsRow;
        }),
        update: vi.fn(async ({ data }: any) => {
          Object.assign(pinsRow, data);
          return pinsRow;
        }),
      },
    };
    events = { log: vi.fn(async () => ({})) };
    service = new PinsService(
      prisma,
      makeConfig({ PIN_MAX_ATTEMPTS: '5', PIN_LOCKOUT_SECONDS: '300' }),
      events as any,
    );
  });

  describe('setPins', () => {
    it('rejeita PINs fora do formato', async () => {
      await expect(service.setPins('u1', '123', '4321')).rejects.toThrow(
        BadRequestException,
      );
      await expect(service.setPins('u1', '1234', 'abcdef')).rejects.toThrow(
        BadRequestException,
      );
    });

    it('rejeita PIN de coação igual ao normal', async () => {
      await expect(service.setPins('u1', '1234', '1234')).rejects.toThrow('diferente');
    });

    it('salva apenas hashes (nunca o PIN em texto)', async () => {
      await service.setPins('u1', '1234', '4321');
      expect(pinsRow.pinNormalHash).not.toBe('1234');
      expect(pinsRow.pinDuressHash).not.toBe('4321');
      expect(await bcrypt.compare('1234', pinsRow.pinNormalHash)).toBe(true);
      expect(await bcrypt.compare('4321', pinsRow.pinDuressHash)).toBe(true);
      expect(events.log).toHaveBeenCalledWith(
        expect.objectContaining({ type: EventType.PINS_UPDATED }),
      );
    });
  });

  describe('validatePin', () => {
    beforeEach(async () => {
      await service.setPins('u1', '1234', '4321');
      events.log.mockClear();
    });

    it('retorna a MESMA resposta visível para PIN normal e PIN de coação', async () => {
      const normal = await service.validatePin('u1', '1234');
      const duress = await service.validatePin('u1', '4321');
      expect(normal).toEqual({ ok: true });
      expect(duress).toEqual({ ok: true });
      expect(Object.keys(normal)).toEqual(Object.keys(duress));
    });

    it('registra DURESS_PIN_USED apenas no PIN de coação', async () => {
      await service.validatePin('u1', '4321');
      expect(events.log).toHaveBeenCalledWith(
        expect.objectContaining({ type: EventType.DURESS_PIN_USED }),
      );

      events.log.mockClear();
      await service.validatePin('u1', '1234');
      expect(events.log).not.toHaveBeenCalledWith(
        expect.objectContaining({ type: EventType.DURESS_PIN_USED }),
      );
      expect(events.log).toHaveBeenCalledWith(
        expect.objectContaining({ type: EventType.PIN_VALIDATED }),
      );
    });

    it('retorna ok:false para PIN errado', async () => {
      expect(await service.validatePin('u1', '9999')).toEqual({ ok: false });
    });

    it('bloqueia temporariamente após N tentativas erradas', async () => {
      for (let i = 0; i < 5; i++) {
        await service.validatePin('u1', '9999');
      }
      expect(events.log).toHaveBeenCalledWith(
        expect.objectContaining({ type: EventType.PIN_LOCKED_OUT }),
      );
      expect(pinsRow.lockedUntil).toBeInstanceOf(Date);

      // mesmo o PIN correto é rejeitado durante o bloqueio
      await expect(service.validatePin('u1', '1234')).rejects.toThrow(HttpException);
      await expect(service.validatePin('u1', '1234')).rejects.toMatchObject({
        status: 429,
      });
    });

    it('zera as tentativas após um acerto', async () => {
      await service.validatePin('u1', '9999');
      await service.validatePin('u1', '9999');
      await service.validatePin('u1', '1234');
      expect(pinsRow.failedAttempts).toBe(0);
    });
  });
});
