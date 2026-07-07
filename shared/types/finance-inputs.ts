export type NumericValue = string | number | null;

export type TFieldType = "Percentage" | "Number";

export interface IFinanceInput {
    mrp: NumericValue;
    retailerMargin: NumericValue;
    retailerMarginType: TFieldType;
    rsMargin: NumericValue;
    rsMarginType: TFieldType;
    priceOff: NumericValue;
    priceOffType: TFieldType;
    wrapperPrice: NumericValue;
}