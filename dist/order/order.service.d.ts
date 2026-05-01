import { OrderItem, DeliveryType, Lang } from '../session/session.service';
export declare class OrderService {
    formatCart(cart: OrderItem[], lang: Lang): string;
    formatOrder(cart: OrderItem[], deliveryType: DeliveryType, address: string, phone: string, name: string, lang: Lang): string;
    getTotal(cart: OrderItem[]): number;
}
