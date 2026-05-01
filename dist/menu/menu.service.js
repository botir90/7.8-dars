"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.MenuService = void 0;
const common_1 = require("@nestjs/common");
let MenuService = class MenuService {
    constructor() {
        this.items = [
            {
                id: 1,
                name: 'Coca-Cola',
                price: 15000,
                category: 'Ichimliklar',
                emoji: '🥤',
                photo: 'https://upload.wikimedia.org/wikipedia/commons/thumb/1/11/Coca-Cola_bottle_cap.svg/800px-Coca-Cola_bottle_cap.svg.png',
                description: 'Sovuq va yangilovchi gazli ichimlik. Tarkibi: suv, shakar, karamel bo\'yoq, fosfor kislota.',
            },
            {
                id: 2,
                name: 'Pepsi',
                price: 15000,
                category: 'Ichimliklar',
                emoji: '🥤',
                photo: 'https://upload.wikimedia.org/wikipedia/commons/thumb/7/75/Pepsi_logo_2014.svg/800px-Pepsi_logo_2014.svg.png',
                description: 'Klassik gazli ichimlik. Tarkibi: suv, shakar, karamel bo\'yoq, limon kislota.',
            },
            {
                id: 3,
                name: 'Limonad',
                price: 18000,
                category: 'Ichimliklar',
                emoji: '🍋',
                photo: 'https://upload.wikimedia.org/wikipedia/commons/thumb/5/5b/Lemonade_glass.jpg/800px-Lemonade_glass.jpg',
                description: 'Tabiiy limon sharbati. Tarkibi: limon, suv, shakar, nanalar.',
            },
            {
                id: 4,
                name: 'Choy',
                price: 10000,
                category: 'Ichimliklar',
                emoji: '🍵',
                photo: 'https://upload.wikimedia.org/wikipedia/commons/thumb/3/35/Genmaicha.jpg/800px-Genmaicha.jpg',
                description: 'Issiq qora choy. Tarkibi: choy barglari, suv.',
            },
            {
                id: 5,
                name: 'Burger',
                price: 45000,
                category: 'Yeguliklar',
                emoji: '🍔',
                photo: 'https://upload.wikimedia.org/wikipedia/commons/thumb/4/47/PNG_transparency_demonstration_1.png/280px-PNG_transparency_demonstration_1.png',
                description: 'Mazali burger. Tarkibi: mol go\'shti, pomidor, salat, pishloq, sous, non.',
            },
            {
                id: 6,
                name: 'Hot-Dog',
                price: 30000,
                category: 'Yeguliklar',
                emoji: '🌭',
                photo: 'https://upload.wikimedia.org/wikipedia/commons/thumb/b/b1/Hot_dog_with_mustard.png/800px-Hot_dog_with_mustard.png',
                description: 'Klassik hot-dog. Tarkibi: sosiska, non, ketchup, gorchitsa.',
            },
            {
                id: 7,
                name: 'Pizza',
                price: 65000,
                category: 'Yeguliklar',
                emoji: '🍕',
                photo: 'https://upload.wikimedia.org/wikipedia/commons/thumb/a/a3/Eq_it-na_pizza-margherita_sep2005_sml.jpg/800px-Eq_it-na_pizza-margherita_sep2005_sml.jpg',
                description: 'Italyan pizza. Tarkibi: xamir, pomidor sousi, pishloq, kolbasa, qo\'ziqorin.',
            },
            {
                id: 8,
                name: 'Lavash',
                price: 35000,
                category: 'Yeguliklar',
                emoji: '🌯',
                photo: 'https://upload.wikimedia.org/wikipedia/commons/thumb/3/37/Shawarma_Palace_Ottawa.jpg/800px-Shawarma_Ottawa.jpg',
                description: 'Mazali lavash. Tarkibi: lavash, tovuq, sabzavotlar, sous.',
            },
            {
                id: 9,
                name: 'Donut',
                price: 20000,
                category: 'Shirinliklar',
                emoji: '🍩',
                photo: 'https://upload.wikimedia.org/wikipedia/commons/thumb/a/a5/Glazed-Donut.jpg/800px-Glazed-Donut.jpg',
                description: 'Shirin donut. Tarkibi: un, shakar, yog\', shokolad glasur.',
            },
            {
                id: 10,
                name: 'Cake',
                price: 35000,
                category: 'Shirinliklar',
                emoji: '🍰',
                photo: 'https://upload.wikimedia.org/wikipedia/commons/thumb/4/4b/Chocolate_chip_cookies_-_kimberly_vardeman.jpg/800px-Chocolate_chip_cookies_-_kimberly_vardeman.jpg',
                description: 'Tort bo\'lagi. Tarkibi: un, shakar, tuxum, krem, meva.',
            },
            {
                id: 11,
                name: 'Ice Cream',
                price: 18000,
                category: 'Shirinliklar',
                emoji: '🍦',
                photo: 'https://upload.wikimedia.org/wikipedia/commons/thumb/3/31/Ice_cream_cone_2.jpg/800px-Ice_cream_cone_2.jpg',
                description: 'Muzqaymoq. Tarkibi: sut, shakar, vanilin, krem.',
            },
        ];
    }
    getAll() {
        return this.items;
    }
    getById(id) {
        return this.items.find(i => i.id === id);
    }
    getCategories() {
        return [...new Set(this.items.map(i => i.category))];
    }
    getByCategory(category) {
        return this.items.filter(i => i.category === category);
    }
};
exports.MenuService = MenuService;
exports.MenuService = MenuService = __decorate([
    (0, common_1.Injectable)()
], MenuService);
//# sourceMappingURL=menu.service.js.map