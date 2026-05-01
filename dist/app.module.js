"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.AppModule = void 0;
const common_1 = require("@nestjs/common");
const nestjs_telegraf_1 = require("nestjs-telegraf");
const telegram_update_1 = require("./telegram/telegram.update");
const menu_service_1 = require("./menu/menu.service");
const order_service_1 = require("./order/order.service");
const session_service_1 = require("./session/session.service");
const admin_service_1 = require("./admin/admin.service");
let AppModule = class AppModule {
};
exports.AppModule = AppModule;
exports.AppModule = AppModule = __decorate([
    (0, common_1.Module)({
        imports: [
            nestjs_telegraf_1.TelegrafModule.forRoot({
                token: '8248912312:AAFzeKvfhcEPmUc3uhdmlaCvV7UF_rIHax8',
            }),
        ],
        providers: [telegram_update_1.TelegramUpdate, menu_service_1.MenuService, order_service_1.OrderService, session_service_1.SessionService, admin_service_1.AdminService],
    })
], AppModule);
//# sourceMappingURL=app.module.js.map