import { Telegraf } from 'telegraf';
import { Context } from 'telegraf';
export declare class AdminService {
    private readonly bot;
    private adminChatId;
    constructor(bot: Telegraf<Context>);
    sendOrderToAdmin(orderText: string): Promise<void>;
}
