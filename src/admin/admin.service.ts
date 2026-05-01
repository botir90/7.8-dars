import { Injectable } from '@nestjs/common';
import { InjectBot } from 'nestjs-telegraf';
import { Telegraf } from 'telegraf';
import { Context } from 'telegraf';

@Injectable()
export class AdminService {
  private adminChatId = '7369661363';

  constructor(@InjectBot() private readonly bot: Telegraf<Context>) {}

  async sendOrderToAdmin(orderText: string): Promise<void> {
    try {
      await this.bot.telegram.sendMessage(this.adminChatId, orderText);
    } catch (e) {
      console.error('Admin ga xabar yuborishda xato:', e.message);
    }
  }
}