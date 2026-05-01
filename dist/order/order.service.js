"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.OrderService = void 0;
const common_1 = require("@nestjs/common");
let OrderService = class OrderService {
    formatCart(cart, lang) {
        if (cart.length === 0) {
            return lang === 'uz' ? 'Savat bosh' : 'Корзина пуста';
        }
        let text = lang === 'uz' ? '🛒 Savatingiz:\n\n' : '🛒 Ваша корзина:\n\n';
        let total = 0;
        for (const item of cart) {
            const name = lang === 'uz' ? item.name_uz : item.name_ru;
            const sum = item.price * item.quantity;
            total += sum;
            text += `${name} x${item.quantity} — ${sum.toLocaleString()} so'm\n`;
        }
        text += `\n💰 ${lang === 'uz' ? 'Jami' : 'Итого'}: ${total.toLocaleString()} so'm`;
        return text;
    }
    formatOrder(cart, deliveryType, address, phone, name, lang) {
        let total = 0;
        let items = '';
        for (const item of cart) {
            const itemName = lang === 'uz' ? item.name_uz : item.name_ru;
            const sum = item.price * item.quantity;
            total += sum;
            items += `  - ${itemName} x${item.quantity} — ${sum.toLocaleString()} so'm\n`;
        }
        const delivery = deliveryType === 'delivery'
            ? (lang === 'uz' ? 'Yetkazib berish' : 'Доставка')
            : (lang === 'uz' ? 'Olib ketish' : 'Самовывоз');
        return (`🆕 Yangi buyurtma!\n\n` +
            `👤 Ism: ${name}\n` +
            `📞 Tel: ${phone}\n` +
            `🚗 Usul: ${delivery}\n` +
            (deliveryType === 'delivery' ? `📍 Manzil: ${address}\n` : '') +
            `\n🛒 Buyurtma:\n${items}` +
            `\n💰 Jami: ${total.toLocaleString()} so'm`);
    }
    getTotal(cart) {
        return cart.reduce((sum, item) => sum + item.price * item.quantity, 0);
    }
};
exports.OrderService = OrderService;
exports.OrderService = OrderService = __decorate([
    (0, common_1.Injectable)()
], OrderService);
//# sourceMappingURL=order.service.js.map