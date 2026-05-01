export interface MenuItem {
    id: number;
    name: string;
    price: number;
    category: string;
    emoji: string;
    photo: string;
    description: string;
}
export declare class MenuService {
    private items;
    getAll(): MenuItem[];
    getById(id: number): MenuItem | undefined;
    getCategories(): string[];
    getByCategory(category: string): MenuItem[];
}
