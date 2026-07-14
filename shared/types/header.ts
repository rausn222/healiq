import { networkPlanning, paidBible, adminCenter, CCR } from "@/constants/header";

export type TModule = typeof networkPlanning | typeof paidBible | typeof adminCenter | typeof CCR | undefined;

export interface INavItem {
    label: string;
    path?: string;
}

