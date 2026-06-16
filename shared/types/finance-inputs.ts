export interface IFinanceInput {
    mrp: number | null,
    retailerMargin: number | null,
    retailerMarginType: "% Percentage" | "Number",
    rsMargin: number | null,
    rsMarginType: "% Percentage" | "Number",
    priceOff: number | null,
    priceOffType: "% Percentage" | "Number",
    printedPrice: number | null 
}