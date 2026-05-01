export type OrderItem = {
    name: string;
    name_uz: string;
    name_ru: string;
    price: number;
    quantity: number;
};
export type DeliveryType = 'delivery' | 'pickup';
export type Lang = 'uz' | 'ru';
export type Step = 'lang' | 'menu' | 'cart' | 'delivery_type' | 'address' | 'phone' | 'confirm';
export interface UserSession {
    lang: Lang;
    step: Step;
    cart: OrderItem[];
    deliveryType: DeliveryType;
    address: string;
    phone: string;
}
export declare class SessionService {
    private sessions;
    get(userId: number): UserSession;
    set(userId: number, session: UserSession): void;
    reset(userId: number): void;
    private defaultSession;
}
