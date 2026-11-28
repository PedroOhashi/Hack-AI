import { Logger } from '@nestjs/common';

/**
 * Adapter de envio de SMS. O resto do sistema só conhece esta interface;
 * novos provedores entram como novas implementações.
 */
export interface SmsProvider {
  send(to: string, message: string): Promise<void>;
}

export const SMS_PROVIDER = Symbol('SMS_PROVIDER');

/** Provedor de desenvolvimento: apenas loga a mensagem no console. */
export class ConsoleSmsProvider implements SmsProvider {
  private readonly logger = new Logger('SmsProvider');

  async send(to: string, message: string): Promise<void> {
    this.logger.log(`[SMS → ${to}] ${message}`);
  }
}

/**
 * Provedor Twilio — usa a REST API diretamente (sem SDK).
 * Requer TWILIO_ACCOUNT_SID, TWILIO_AUTH_TOKEN e TWILIO_FROM_NUMBER.
 */
export class TwilioSmsProvider implements SmsProvider {
  constructor(
    private readonly accountSid: string,
    private readonly authToken: string,
    private readonly fromNumber: string,
  ) {}

  async send(to: string, message: string): Promise<void> {
    const url = `https://api.twilio.com/2010-04-01/Accounts/${this.accountSid}/Messages.json`;
    const res = await fetch(url, {
      method: 'POST',
      headers: {
        Authorization:
          'Basic ' +
          Buffer.from(`${this.accountSid}:${this.authToken}`).toString('base64'),
        'Content-Type': 'application/x-www-form-urlencoded',
      },
      body: new URLSearchParams({
        To: to,
        From: this.fromNumber,
        Body: message,
      }),
    });
    if (!res.ok) {
      const body = await res.text();
      throw new Error(`Twilio falhou (${res.status}): ${body}`);
    }
  }
}
