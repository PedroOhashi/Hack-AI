import { Module } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { ConsoleSmsProvider, SMS_PROVIDER, TwilioSmsProvider } from './sms.provider';

@Module({
  providers: [
    {
      provide: SMS_PROVIDER,
      inject: [ConfigService],
      useFactory: (config: ConfigService) => {
        if (config.get<string>('SMS_PROVIDER') === 'twilio') {
          return new TwilioSmsProvider(
            config.getOrThrow<string>('TWILIO_ACCOUNT_SID'),
            config.getOrThrow<string>('TWILIO_AUTH_TOKEN'),
            config.getOrThrow<string>('TWILIO_FROM_NUMBER'),
          );
        }
        return new ConsoleSmsProvider();
      },
    },
  ],
  exports: [SMS_PROVIDER],
})
export class SmsModule {}
