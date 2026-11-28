import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  Patch,
  UseGuards,
} from '@nestjs/common';
import { IsOptional, IsString, MaxLength } from 'class-validator';
import { AuthGuard } from '../common/auth.guard';
import { PrismaService } from '../common/prisma.service';
import { UserId } from '../common/user-id.decorator';

class UpdateMeDto {
  @IsOptional()
  @IsString()
  @MaxLength(120)
  name?: string;
}

@Controller('users')
@UseGuards(AuthGuard)
export class UsersController {
  constructor(private readonly prisma: PrismaService) {}

  @Get('me')
  async me(@UserId() userId: string) {
    const user = await this.prisma.user.findUniqueOrThrow({
      where: { id: userId },
      select: {
        id: true,
        phone: true,
        name: true,
        createdAt: true,
        onboardingCompletedAt: true,
      },
    });
    return user;
  }

  @Patch('me')
  async updateMe(@UserId() userId: string, @Body() dto: UpdateMeDto) {
    return this.prisma.user.update({
      where: { id: userId },
      data: { name: dto.name },
      select: { id: true, phone: true, name: true },
    });
  }

  /**
   * Exclusão de conta (LGPD): apaga o usuário e todos os dados relacionados.
   * As relações com user_id usam onDelete: Cascade; também removemos dados
   * pré-cadastro ligados ao telefone (códigos OTP e eventos anônimos).
   */
  @Delete('me')
  @HttpCode(204)
  async deleteMe(@UserId() userId: string) {
    const user = await this.prisma.user.findUniqueOrThrow({
      where: { id: userId },
      select: { phone: true },
    });
    await this.prisma.$transaction([
      this.prisma.otpCode.deleteMany({ where: { phone: user.phone } }),
      this.prisma.event.deleteMany({ where: { phone: user.phone } }),
      this.prisma.user.delete({ where: { id: userId } }),
    ]);
  }
}
