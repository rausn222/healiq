type NumericValue = string | number | null;

export interface IFinanceInput {
    mrp: NumericValue;
    retailerMargin: NumericValue;
    retailerMarginType: "Percentage" | "Number";
    rsMargin: NumericValue;
    rsMarginType: "Percentage" | "Number";
    priceOff: NumericValue;
    priceOffType: "Percentage" | "Number";
    wrapperPrice: NumericValue;
}