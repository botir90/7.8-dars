"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
var __param = (this && this.__param) || function (paramIndex, decorator) {
    return function (target, key) { decorator(target, key, paramIndex); }
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.TelegramUpdate = void 0;
const common_1 = require("@nestjs/common");
const nestjs_telegraf_1 = require("nestjs-telegraf");
const telegraf_1 = require("telegraf");
const menu_service_1 = require("../menu/menu.service");
const order_service_1 = require("../order/order.service");
const session_service_1 = require("../session/session.service");
const admin_service_1 = require("../admin/admin.service");
let TelegramUpdate = class TelegramUpdate {
    constructor(bot, menuService, orderService, sessionService, adminService) {
        this.bot = bot;
        this.menuService = menuService;
        this.orderService = orderService;
        this.sessionService = sessionService;
        this.adminService = adminService;
    }
    async onStart(ctx) {
        const userId = ctx.from?.id;
        const name = ctx.from?.first_name ?? 'Mehmon';
        if (userId)
            this.sessionService.reset(userId);
        await ctx.reply(`👋 Salom, ${name}!\n\n` +
            `🍔 Mini FastFood ga xush kelibsiz!\n\n` +
            `⏰ Ish vaqti: 09:00 - 23:00\n` +
            `📞 Telefon: +998888882847\n\n` +
            `Quyidagi kategoriyalardan birini tanlang:`, telegraf_1.Markup.keyboard([
            ['🥤 Ichimliklar', '🍔 Yeguliklar'],
            ['🍩 Shirinliklar'],
            ['🛒 Savatni korish', '📞 Bog\'lanish'],
        ]).resize());
    }
    async onText(ctx) {
        const userId = ctx.from?.id;
        if (!userId)
            return;
        const text = ctx.message.text?.trim();
        const session = this.sessionService.get(userId);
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
        if (text === '🛒 Savatni korish') {
            await this.showCart(ctx, session, userId);
            return;
        }
        if (text === '📞 Bog\'lanish') {
            await ctx.reply('📞 Biz bilan bog\'laning:\n\n📱 Telefon: +998888882847', telegraf_1.Markup.inlineKeyboard([
                [telegraf_1.Markup.button.url('💬 Yozish', 'https://t.me/+998888882847')]
            ]));
            return;
        }
        if (text === '🏠 Bosh menyu') {
            await this.onStart(ctx);
            return;
        }
        const found = await this.sendItemDetail(ctx, text);
        if (found)
            return;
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
    async onCallbackQuery(ctx) {
        const userId = ctx.from?.id;
        if (!userId)
            return;
        const data = ctx.callbackQuery?.data;
        const session = this.sessionService.get(userId);
        if (data?.startsWith('add_')) {
            const itemId = parseInt(data.replace('add_', ''));
            const item = this.menuService.getById(itemId);
            if (item) {
                const existing = session.cart.find(c => c.name === item.name);
                if (existing) {
                    existing.quantity++;
                }
                else {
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
    async showCategory(ctx, category) {
        const items = this.menuService.getByCategory(category);
        await ctx.reply(`${category} bo'limi:`, telegraf_1.Markup.keyboard([
            ...items.map(i => [`${i.emoji} ${i.name}`]),
            ['🛒 Savatni korish', '🏠 Bosh menyu'],
        ]).resize());
    }
    async showItem(ctx) { }
    async sendItemDetail(ctx, itemName) {
        const items = this.menuService.getAll();
        const item = items.find(i => `${i.emoji} ${i.name}` === itemName);
        if (!item)
            return false;
        try {
            await ctx.replyWithPhoto(item.photo, {
                caption: `${item.emoji} *${item.name}*\n\n` +
                    `💰 Narxi: *${item.price.toLocaleString()} so'm*\n\n` +
                    `📋 Tarkibi: ${item.description}`,
                parse_mode: 'Markdown',
                reply_markup: telegraf_1.Markup.inlineKeyboard([
                    [telegraf_1.Markup.button.callback('🛒 Savatga qo\'shish', `add_${item.id}`)],
                    [telegraf_1.Markup.button.callback('🛒 Savatni ko\'rish', 'show_cart')],
                ]).reply_markup,
            });
        }
        catch {
            await ctx.reply(`${item.emoji} *${item.name}*\n\n` +
                `💰 Narxi: *${item.price.toLocaleString()} so'm*\n\n` +
                `📋 Tarkibi: ${item.description}`, {
                parse_mode: 'Markdown',
                ...telegraf_1.Markup.inlineKeyboard([
                    [telegraf_1.Markup.button.callback('🛒 Savatga qo\'shish', `add_${item.id}`)],
                    [telegraf_1.Markup.button.callback('🛒 Savatni ko\'rish', 'show_cart')],
                ]),
            });
        }
        return true;
    }
    async showCart(ctx, session, userId) {
        if (session.cart.length === 0) {
            await ctx.reply('Savat bosh! Biror mahsulot tanlang.', telegraf_1.Markup.keyboard([
                ['🥤 Ichimliklar', '🍔 Yeguliklar'],
                ['🍩 Shirinliklar'],
                ['🏠 Bosh menyu'],
            ]).resize());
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
        await ctx.reply(text, telegraf_1.Markup.inlineKeyboard([
            [telegraf_1.Markup.button.callback('✅ Buyurtma berish', 'checkout')],
            [telegraf_1.Markup.button.callback('🗑 Savatni tozalash', 'clear_cart')],
        ]));
    }
    async askDeliveryType(ctx, session) {
        await ctx.reply('Qanday olasiz?', telegraf_1.Markup.keyboard([
            ['🚗 Yetkazib berish'],
            ['🏃 Olib ketish'],
        ]).resize());
    }
    async handleDeliveryType(ctx, session, text, userId) {
        if (text === '🚗 Yetkazib berish') {
            session.deliveryType = 'delivery';
            session.step = 'address';
            this.sessionService.set(userId, session);
            await this.askAddress(ctx);
        }
        else if (text === '🏃 Olib ketish') {
            session.deliveryType = 'pickup';
            session.step = 'phone';
            this.sessionService.set(userId, session);
            await this.askPhone(ctx);
        }
    }
    async askAddress(ctx) {
        await ctx.reply('📍 Manzilingizni yuboring:', {
            reply_markup: {
                keyboard: [
                    [{ text: '📍 Lokatsiya yuborish', request_location: true }],
                    ['✏️ Matn bilan yozish'],
                ],
                resize_keyboard: true,
            },
        });
    }
    async handleAddress(ctx, session, text, userId) {
        if (text === '✏️ Matn bilan yozish') {
            await ctx.reply('Manzilingizni yozing:', telegraf_1.Markup.removeKeyboard());
            return;
        }
        session.address = text;
        session.step = 'phone';
        this.sessionService.set(userId, session);
        await this.askPhone(ctx);
    }
    async onLocation(ctx) {
        const userId = ctx.from?.id;
        if (!userId)
            return;
        const session = this.sessionService.get(userId);
        if (session.step !== 'address')
            return;
        const loc = ctx.message.location;
        session.address = `https://maps.google.com/?q=${loc.latitude},${loc.longitude}`;
        session.step = 'phone';
        this.sessionService.set(userId, session);
        await this.askPhone(ctx);
    }
    async askPhone(ctx) {
        await ctx.reply('📞 Telefon raqamingizni yuboring:', {
            reply_markup: {
                keyboard: [
                    [{ text: '📞 Raqamni yuborish', request_contact: true }],
                ],
                resize_keyboard: true,
            },
        });
    }
    async handlePhone(ctx, session, text, userId) {
        session.phone = text;
        session.step = 'confirm';
        this.sessionService.set(userId, session);
        await this.showConfirm(ctx, session);
    }
    async onContact(ctx) {
        const userId = ctx.from?.id;
        if (!userId)
            return;
        const session = this.sessionService.get(userId);
        if (session.step !== 'phone')
            return;
        const contact = ctx.message.contact;
        session.phone = contact.phone_number;
        session.step = 'confirm';
        this.sessionService.set(userId, session);
        await this.showConfirm(ctx, session);
    }
    async showConfirm(ctx, session) {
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
        await ctx.reply(text, telegraf_1.Markup.keyboard([
            ['✅ Tasdiqlash'],
            ['❌ Bekor qilish'],
        ]).resize());
    }
    async handleConfirm(ctx, session, text, userId) {
        if (text === '✅ Tasdiqlash') {
            const name = ((ctx.from?.first_name || '') + ' ' + (ctx.from?.last_name || '')).trim();
            let total = 0;
            let items = '';
            for (const item of session.cart) {
                const sum = item.price * item.quantity;
                total += sum;
                items += `  - ${item.name} x${item.quantity} — ${sum.toLocaleString()} so'm\n`;
            }
            const orderText = `🆕 Yangi buyurtma!\n\n` +
                `👤 Ism: ${name}\n` +
                `📞 Tel: ${session.phone}\n` +
                `🚗 Usul: ${session.deliveryType === 'delivery' ? 'Yetkazib berish' : 'Olib ketish'}\n` +
                (session.deliveryType === 'delivery' ? `📍 Manzil: ${session.address}\n` : '') +
                `\n🛒 Buyurtma:\n${items}` +
                `\n💰 Jami: ${total.toLocaleString()} so'm`;
            await this.adminService.sendOrderToAdmin(orderText);
            await ctx.reply('✅ Buyurtmangiz qabul qilindi!\n\nTez orada siz bilan bog\'lanamiz!\n📞 +998888882847', telegraf_1.Markup.keyboard([['🏠 Bosh menyu']]).resize());
            this.sessionService.reset(userId);
        }
        else if (text === '❌ Bekor qilish') {
            this.sessionService.reset(userId);
            await this.onStart(ctx);
        }
    }
};
exports.TelegramUpdate = TelegramUpdate;
__decorate([
    (0, nestjs_telegraf_1.Start)(),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [telegraf_1.Context]),
    __metadata("design:returntype", Promise)
], TelegramUpdate.prototype, "onStart", null);
__decorate([
    (0, nestjs_telegraf_1.On)('text'),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [telegraf_1.Context]),
    __metadata("design:returntype", Promise)
], TelegramUpdate.prototype, "onText", null);
__decorate([
    (0, nestjs_telegraf_1.On)('callback_query'),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [telegraf_1.Context]),
    __metadata("design:returntype", Promise)
], TelegramUpdate.prototype, "onCallbackQuery", null);
__decorate([
    (0, nestjs_telegraf_1.On)('text'),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [telegraf_1.Context]),
    __metadata("design:returntype", Promise)
], TelegramUpdate.prototype, "showItem", null);
__decorate([
    (0, nestjs_telegraf_1.On)('location'),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [telegraf_1.Context]),
    __metadata("design:returntype", Promise)
], TelegramUpdate.prototype, "onLocation", null);
__decorate([
    (0, nestjs_telegraf_1.On)('contact'),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [telegraf_1.Context]),
    __metadata("design:returntype", Promise)
], TelegramUpdate.prototype, "onContact", null);
exports.TelegramUpdate = TelegramUpdate = __decorate([
    (0, nestjs_telegraf_1.Update)(),
    (0, common_1.Injectable)(),
    __param(0, (0, nestjs_telegraf_1.InjectBot)()),
    __metadata("design:paramtypes", [telegraf_1.Telegraf,
        menu_service_1.MenuService,
        order_service_1.OrderService,
        session_service_1.SessionService,
        admin_service_1.AdminService])
], TelegramUpdate);
//# sourceMappingURL=telegram.update.js.map