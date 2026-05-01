import { Injectable } from '@nestjs/common';
import { OrderItem, DeliveryType, Lang } from '../session/session.service';

@Injectable()
export class OrderService {
  formatCart(cart: OrderItem[], lang: Lang): string {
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

  formatOrder(
    cart: OrderItem[],
    deliveryType: DeliveryType,
    address: string,
    phone: string,
    name: string,
    lang: Lang,
  ): string {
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

    return (
      `🆕 Yangi buyurtma!\n\n` +
      `👤 Ism: ${name}\n` +
      `📞 Tel: ${phone}\n` +
      `🚗 Usul: ${delivery}\n` +
      (deliveryType === 'delivery' ? `📍 Manzil: ${address}\n` : '') +
      `\n🛒 Buyurtma:\n${items}` +
      `\n💰 Jami: ${total.toLocaleString()} so'm`
    );
  }

  getTotal(cart: OrderItem[]): number {
    return cart.reduce((sum, item) => sum + item.price * item.quantity, 0);
  }
}