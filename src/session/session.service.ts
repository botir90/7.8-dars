import { Injectable } from '@nestjs/common';

export type OrderItem = {
  name: string;
  name_uz: string;
  name_ru: string;
  price: number;
  quantity: number;
};

export type DeliveryType = 'delivery' | 'pickup';
export type Lang = 'uz' | 'ru';
export type Step =
  | 'lang'
  | 'menu'
  | 'cart'
  | 'delivery_type'
  | 'address'
  | 'phone'
  | 'confirm';

export interface UserSession {
  lang: Lang;
  step: Step;
  cart: OrderItem[];
  deliveryType: DeliveryType;
  address: string;
  phone: string;
}

@Injectable()
export class SessionService {
  private sessions = new Map<number, UserSession>();

  get(userId: number): UserSession {
    if (!this.sessions.has(userId)) {
      this.sessions.set(userId, this.defaultSession());
    }
    return this.sessions.get(userId);
  }

  set(userId: number, session: UserSession): void {
    this.sessions.set(userId, session);
  }

  reset(userId: number): void {
    this.sessions.set(userId, this.defaultSession());
  }

  private defaultSession(): UserSession {
    return {
      lang: 'uz',
      step: 'menu',
      cart: [],
      deliveryType: 'delivery',
      address: '',
      phone: '',
    };
  }
}