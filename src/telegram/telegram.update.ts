import { Injectable } from '@nestjs/common';
import { InjectBot, Update, Start, On } from 'nestjs-telegraf';
import { Context, Telegraf, Markup } from 'telegraf';
import { MenuService } from '../menu/menu.service';
import { OrderService } from '../order/order.service';
import { SessionService, UserSession } from '../session/session.service';
import { AdminService } from '../admin/admin.service';

@Update()
@Injectable()
export class TelegramUpdate {
  constructor(
    @InjectBot() private readonly bot: Telegraf<Context>,
    private readonly menuService: MenuService,
    private readonly orderService: OrderService,
    private readonly sessionService: SessionService,
    private readonly adminService: AdminService,
  ) {}

  @Start()
  async onStart(ctx: Context) {
    const userId = ctx.from?.id;
    const name = ctx.from?.first_name ?? 'Mehmon';
    if (userId) this.sessionService.reset(userId);

    await ctx.reply(
      `👋 Salom, ${name}!\n\n` +
      `🍔 Mini FastFood ga xush kelibsiz!\n\n` +
      `⏰ Ish vaqti: 09:00 - 23:00\n` +
      `📞 Telefon: +998888882847\n\n` +
      `Quyidagi kategoriyalardan birini tanlang:`,
      Markup.keyboard([
        ['🥤 Ichimliklar', '🍔 Yeguliklar'],
        ['🍩 Shirinliklar'],
        ['🛒 Savatni korish', '📞 Bog\'lanish'],
      ]).resize(),
    );
  }

  @On('text')
  async onText(ctx: Context) {
    const userId = ctx.from?.id;
    if (!userId) return;

    const text = (ctx.message as any).text?.trim();
    const session = this.sessionService.get(userId);

    // KATEGORIYALAR
    if (text === '🥤 Ichimliklar') {
      await this.showCategory(ctx, 'Ichimliklar');
      return;
    }
    if (text === '🍔 Yeguliklar') {
      await this.showCategory(ctx, 'Yeguliklar');
      return;
    }
    if (text === '🍩 Shirinliklar') {
      await this.showCategory(ctx, 'Shirinliklar');
      return;
    }

    // SAVAT
    if (text === '🛒 Savatni korish') {
      await this.showCart(ctx, session, userId);
      return;
    }

    // BOG'LANISH
    if (text === '📞 Bog\'lanish') {
      await ctx.reply(
        '📞 Biz bilan bog\'laning:\n\n📱 Telefon: +998888882847',
        Markup.inlineKeyboard([
          [Markup.button.url('💬 Yozish', 'https://t.me/+998888882847')]
        ])
      );
      return;
    }

    // BOSH MENYU
    if (text === '🏠 Bosh menyu') {
      await this.onStart(ctx);
      return;
    }
 const found = await this.sendItemDetail(ctx, text);
  if (found) return;
    // BUYURTMA STEPS
    switch (session.step) {
      case 'delivery_type':
        await this.handleDeliveryType(ctx, session, text, userId);
        break;
      case 'address':
        await this.handleAddress(ctx, session, text, userId);
        break;
      case 'phone':
        await this.handlePhone(ctx, session, text, userId);
        break;
      case 'confirm':
        await this.handleConfirm(ctx, session, text, userId);
        break;
    }
  }

  // INLINE KEYBOARD - Buyurtma berish
  @On('callback_query')
  async onCallbackQuery(ctx: Context) {
    const userId = ctx.from?.id;
    if (!userId) return;

    const data = (ctx as any).callbackQuery?.data;
    const session = this.sessionService.get(userId);

    if (data?.startsWith('add_')) {
      const itemId = parseInt(data.replace('add_', ''));
      const item = this.menuService.getById(itemId);
      if (item) {
        const existing = session.cart.find(c => c.name === item.name);
        if (existing) {
          existing.quantity++;
        } else {
          session.cart.push({
            name: item.name,
            name_uz: item.name,
            name_ru: item.name,
            price: item.price,
            quantity: 1,
          });
        }
        this.sessionService.set(userId, session);
        await ctx.answerCbQuery(`✅ ${item.name} savatga qo'shildi!`);
      }
    }

    if (data === 'show_cart') {
      await ctx.answerCbQuery();
      await this.showCart(ctx, session, userId);
    }

    if (data === 'checkout') {
      await ctx.answerCbQuery();
      if (session.cart.length === 0) {
        await ctx.reply('Savat bosh!');
        return;
      }
      session.step = 'delivery_type';
      this.sessionService.set(userId, session);
      await this.askDeliveryType(ctx, session);
    }

    if (data === 'clear_cart') {
      await ctx.answerCbQuery('🗑 Savat tozalandi!');
      session.cart = [];
      this.sessionService.set(userId, session);
      await this.onStart(ctx);
    }
  }

  // KATEGORIYA MAHSULOTLARI
  private async showCategory(ctx: Context, category: string) {
    const items = this.menuService.getByCategory(category);

    await ctx.reply(
      `${category} bo'limi:`,
      Markup.keyboard([
        ...items.map(i => [`${i.emoji} ${i.name}`]),
        ['🛒 Savatni korish', '🏠 Bosh menyu'],
      ]).resize(),
    );
  }

  // MAHSULOT MA'LUMOTLARI
  @On('text')
  async showItem(ctx: Context) {}

  private async sendItemDetail(ctx: Context, itemName: string) {
    const items = this.menuService.getAll();
    const item = items.find(i => `${i.emoji} ${i.name}` === itemName);
    if (!item) return false;

    try {
      await ctx.replyWithPhoto(item.photo, {
        caption:
          `${item.emoji} *${item.name}*\n\n` +
          `💰 Narxi: *${item.price.toLocaleString()} so'm*\n\n` +
          `📋 Tarkibi: ${item.description}`,
        parse_mode: 'Markdown',
        reply_markup: Markup.inlineKeyboard([
          [Markup.button.callback('🛒 Savatga qo\'shish', `add_${item.id}`)],
          [Markup.button.callback('🛒 Savatni ko\'rish', 'show_cart')],
        ]).reply_markup,
      });
    } catch {
      await ctx.reply(
        `${item.emoji} *${item.name}*\n\n` +
        `💰 Narxi: *${item.price.toLocaleString()} so'm*\n\n` +
        `📋 Tarkibi: ${item.description}`,
        {
          parse_mode: 'Markdown',
          ...Markup.inlineKeyboard([
            [Markup.button.callback('🛒 Savatga qo\'shish', `add_${item.id}`)],
            [Markup.button.callback('🛒 Savatni ko\'rish', 'show_cart')],
          ]),
        }
      );
    }
    return true;
  }

  // SAVAT
  private async showCart(ctx: Context, session: UserSession, userId: number) {
    if (session.cart.length === 0) {
      await ctx.reply(
        'Savat bosh! Biror mahsulot tanlang.',
        Markup.keyboard([
          ['🥤 Ichimliklar', '🍔 Yeguliklar'],
          ['🍩 Shirinliklar'],
          ['🏠 Bosh menyu'],
        ]).resize(),
      );
      return;
    }

    let text = '🛒 Savatingiz:\n\n';
    let total = 0;
    for (const item of session.cart) {
      const sum = item.price * item.quantity;
      total += sum;
      text += `${item.name} x${item.quantity} — ${sum.toLocaleString()} so'm\n`;
    }
    text += `\n💰 Jami: ${total.toLocaleString()} so'm`;

    await ctx.reply(
      text,
      Markup.inlineKeyboard([
        [Markup.button.callback('✅ Buyurtma berish', 'checkout')],
        [Markup.button.callback('🗑 Savatni tozalash', 'clear_cart')],
      ]),
    );
  }

  // YETKAZIB BERISH
  private async askDeliveryType(ctx: Context, session: UserSession) {
    await ctx.reply(
      'Qanday olasiz?',
      Markup.keyboard([
        ['🚗 Yetkazib berish'],
        ['🏃 Olib ketish'],
      ]).resize(),
    );
  }

  private async handleDeliveryType(ctx: Context, session: UserSession, text: string, userId: number) {
    if (text === '🚗 Yetkazib berish') {
      session.deliveryType = 'delivery';
      session.step = 'address';
      this.sessionService.set(userId, session);
      await this.askAddress(ctx);
    } else if (text === '🏃 Olib ketish') {
      session.deliveryType = 'pickup';
      session.step = 'phone';
      this.sessionService.set(userId, session);
      await this.askPhone(ctx);
    }
  }

  // MANZIL
  private async askAddress(ctx: Context) {
    await ctx.reply(
      '📍 Manzilingizni yuboring:',
      {
        reply_markup: {
          keyboard: [
            [{ text: '📍 Lokatsiya yuborish', request_location: true }],
            ['✏️ Matn bilan yozish'],
          ],
          resize_keyboard: true,
        },
      }
    );
  }

  private async handleAddress(ctx: Context, session: UserSession, text: string, userId: number) {
    if (text === '✏️ Matn bilan yozish') {
      await ctx.reply('Manzilingizni yozing:', Markup.removeKeyboard());
      return;
    }
    session.address = text;
    session.step = 'phone';
    this.sessionService.set(userId, session);
    await this.askPhone(ctx);
  }

  @On('location')
  async onLocation(ctx: Context) {
    const userId = ctx.from?.id;
    if (!userId) return;
    const session = this.sessionService.get(userId);
    if (session.step !== 'address') return;
    const loc = (ctx.message as any).location;
    session.address = `https://maps.google.com/?q=${loc.latitude},${loc.longitude}`;
    session.step = 'phone';
    this.sessionService.set(userId, session);
    await this.askPhone(ctx);
  }

  // TELEFON
  private async askPhone(ctx: Context) {
    await ctx.reply(
      '📞 Telefon raqamingizni yuboring:',
      {
        reply_markup: {
          keyboard: [
            [{ text: '📞 Raqamni yuborish', request_contact: true }],
          ],
          resize_keyboard: true,
        },
      }
    );
  }

  private async handlePhone(ctx: Context, session: UserSession, text: string, userId: number) {
    session.phone = text;
    session.step = 'confirm';
    this.sessionService.set(userId, session);
    await this.showConfirm(ctx, session);
  }

  @On('contact')
  async onContact(ctx: Context) {
    const userId = ctx.from?.id;
    if (!userId) return;
    const session = this.sessionService.get(userId);
    if (session.step !== 'phone') return;
    const contact = (ctx.message as any).contact;
    session.phone = contact.phone_number;
    session.step = 'confirm';
    this.sessionService.set(userId, session);
    await this.showConfirm(ctx, session);
  }

  // TASDIQLASH
  private async showConfirm(ctx: Context, session: UserSession) {
    let total = 0;
    let text = '📋 Buyurtmangiz:\n\n';
    for (const item of session.cart) {
      const sum = item.price * item.quantity;
      total += sum;
      text += `${item.name} x${item.quantity} — ${sum.toLocaleString()} so'm\n`;
    }
    text += `\n💰 Jami: ${total.toLocaleString()} so'm\n`;
    text += `🚗 Usul: ${session.deliveryType === 'delivery' ? 'Yetkazib berish' : 'Olib ketish'}\n`;
    if (session.deliveryType === 'delivery') {
      text += `📍 Manzil: ${session.address}\n`;
    }
    text += `📞 Telefon: ${session.phone}`;

    await ctx.reply(
      text,
      Markup.keyboard([
        ['✅ Tasdiqlash'],
        ['❌ Bekor qilish'],
      ]).resize(),
    );
  }

  private async handleConfirm(ctx: Context, session: UserSession, text: string, userId: number) {
    if (text === '✅ Tasdiqlash') {
      const name = ((ctx.from?.first_name || '') + ' ' + (ctx.from?.last_name || '')).trim();

      let total = 0;
      let items = '';
      for (const item of session.cart) {
        const sum = item.price * item.quantity;
        total += sum;
        items += `  - ${item.name} x${item.quantity} — ${sum.toLocaleString()} so'm\n`;
      }

      const orderText =
        `🆕 Yangi buyurtma!\n\n` +
        `👤 Ism: ${name}\n` +
        `📞 Tel: ${session.phone}\n` +
        `🚗 Usul: ${session.deliveryType === 'delivery' ? 'Yetkazib berish' : 'Olib ketish'}\n` +
        (session.deliveryType === 'delivery' ? `📍 Manzil: ${session.address}\n` : '') +
        `\n🛒 Buyurtma:\n${items}` +
        `\n💰 Jami: ${total.toLocaleString()} so'm`;

      await this.adminService.sendOrderToAdmin(orderText);

      await ctx.reply(
        '✅ Buyurtmangiz qabul qilindi!\n\nTez orada siz bilan bog\'lanamiz!\n📞 +998888882847',
        Markup.keyboard([['🏠 Bosh menyu']]).resize(),
      );

      this.sessionService.reset(userId);
    } else if (text === '❌ Bekor qilish') {
      this.sessionService.reset(userId);
      await this.onStart(ctx);
    }
  }
}