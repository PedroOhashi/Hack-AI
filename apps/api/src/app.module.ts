import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { AuthModule } from './auth/auth.module';
import { EventsModule } from './common/events.module';
import { PrismaModule } from './common/prisma.module';
import { PinsModule } from './pins/pins.module';
import { SettingsModule } from './settings/settings.module';
import { SmsModule } from './sms/sms.module';
import { UsersModule } from './users/users.module';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      // lê apps/api/.env e também o .env da raiz do monorepo
      envFilePath: ['.env', '../../.env'],
    }),
    PrismaModule,
    EventsModule,
    SmsModule,
    AuthModule,
    UsersModule,
    PinsModule,
    SettingsModule,
  ],
})
export class AppModule {}
