import { Module } from '@nestjs/common';
import { TelegrafModule } from 'nestjs-telegraf';
import { TelegramUpdate } from './telegram/telegram.update';
import { MenuService } from './menu/menu.service';
import { OrderService } from './order/order.service';
import { SessionService } from './session/session.service';
import { AdminService } from './admin/admin.service';

@Module({
  imports: [
    TelegrafModule.forRoot({
      token: '8248912312:AAFzeKvfhcEPmUc3uhdmlaCvV7UF_rIHax8',
    }),
  ],
  providers: [TelegramUpdate, MenuService, OrderService, SessionService, AdminService],
})
export class AppModule {}