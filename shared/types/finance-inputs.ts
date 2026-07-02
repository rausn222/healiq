
type TFieldType = "percentage" | "number";

export interface IFinanceInput {
  mrp: string | number;

  retailer_margin: string | number;
  retailer_margin_type: TFieldType;

  rs_margin: string | number;
  rs_margin_type: TFieldType;

  price_off: string | number;
  price_off_type: TFieldType;

  wrapper_price: string | number;

  production_activation: Date | null;
  invoicing_activation: Date | null;

  production_end_date: Date | null;
  invoicing_end_date: Date | null;

  rs_type: string;
  child_item_packed_with_parent: string;
  free_units_per_case: string | number;
  offer_mrp: string | number;
  offer_qty: string | number;
  child_lot_code_mrp: string;
  child_cbu_code: string;
  child_description: string;
  child_region: string;
  child_channel: string;
  ratio: string | number;
  transfer_price: string | number;
}

