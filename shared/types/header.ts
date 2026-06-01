import { networkPlanning, paidBible, adminCenter} from "@/constants/header";

export type TModule = typeof networkPlanning | typeof paidBible | typeof adminCenter | undefined;

export interface INavItem {
    label: string;
    path?: string;
}

