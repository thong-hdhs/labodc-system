import {
  BadRequestException,
  Body,
  Controller,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  Post,
  Query,
  UseGuards,
} from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { JwtPayload, UserRole } from '@labodc/shared-types';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { CurrentUser, Roles, RolesGuard } from '../common/guards/roles.guard';
import { PaymentsSpikeService } from './payments-spike.service';
import {
  CreatePayosOrderDto,
  PayosWebhookBodyDto,
} from './payos-spike.types';

@ApiTags('Payments')
@Controller('api/v1/payments')
export class PaymentsSpikeController {
  constructor(private readonly paymentsSpikeService: PaymentsSpikeService) {}

  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.ENTERPRISE, UserRole.LAB_ADMIN, UserRole.SYSTEM_ADMIN)
  @Post('orders')
  @HttpCode(HttpStatus.CREATED)
  createPayosOrder(
    @CurrentUser() user: JwtPayload,
    @Body() dto: CreatePayosOrderDto,
  ) {
    return this.paymentsSpikeService.createSandboxPaymentOrder(user, dto);
  }

  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.ENTERPRISE, UserRole.LAB_ADMIN, UserRole.SYSTEM_ADMIN)
  @Get('orders')
  listOrders(
    @CurrentUser() user: JwtPayload,
    @Query('projectId') projectId?: string,
  ) {
    return this.paymentsSpikeService.listOrdersForProject(user, projectId);
  }

  @Get('orders/:orderCode/return-check')
  checkClientRedirect(@Param('orderCode') orderCode: string) {
    return this.paymentsSpikeService.checkClientRedirectReturn(
      this.parsePositiveOrderCode(orderCode),
    );
  }

  @Post('webhooks/payos')
  @HttpCode(HttpStatus.OK)
  handlePayosWebhook(@Body() body: PayosWebhookBodyDto) {
    return this.paymentsSpikeService.handlePayosWebhook(body);
  }

  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.ENTERPRISE, UserRole.LAB_ADMIN, UserRole.SYSTEM_ADMIN)
  @Post('orders/:orderCode/simulate-signed-webhook')
  @HttpCode(HttpStatus.OK)
  async simulateSignedWebhook(
    @CurrentUser() user: JwtPayload,
    @Param('orderCode') orderCode: string,
    @Body() body?: { reference?: string },
  ) {
    const signedPayload =
      await this.paymentsSpikeService.buildSignedSandboxWebhookPayload(
        this.parsePositiveOrderCode(orderCode),
        body?.reference || 'FT26306999999',
        user,
      );
    return this.paymentsSpikeService.handlePayosWebhook(signedPayload);
  }

  private parsePositiveOrderCode(raw: string): number {
    const parsed = Number(raw);
    if (!Number.isSafeInteger(parsed) || parsed <= 0) {
      throw new BadRequestException(
        'Mã đơn thanh toán (orderCode) phải là số nguyên dương hợp lệ.',
      );
    }
    return parsed;
  }
}
