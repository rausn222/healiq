export type TFinanceValue = string | number | Date | null | undefined;
export type TFieldType = "percentage" | "number";
export type TFieldDate = Date | string | null;

export interface IFinanceInput {
  mrp: string | number;

  retailer_margin: string | number;
  retailer_margin_type: TFieldType;

  rs_margin: string | number;
  rs_margin_type: TFieldType;

  price_off: string | number;
  price_off_type: TFieldType;

  wrapper_price: string | number;

  production_activation: TFieldDate;
  invoicing_activation: TFieldDate;

  production_end_date: TFieldDate;
  invoicing_end_date: TFieldDate;

  rs_type: string;
  child_item_packed_with_parent: string;
  free_units_per_case: string | number;
  offer_mrp: string | number;
  offer_qty: string | number;
  f_price_circular_type: string | number;
  child_lot_code_mrp: string;
  child_cbu_code: string;
  child_description: string;
  child_region: string;
  child_channel: string;
  ratio: string | number;
  transfer_price: string | number;
}


export type TPercentageNumberField =
  | "retailer_margin_type"
  | "rs_margin_type"
  | "price_off_type";


export type TFinanceFieldVisibility =
  | "always"
  | "commonMargin"
  | "launchOrRelaunch"
  | "activation"
  | "childParent";


export interface IFinanceFieldConfig {
  label: string;
  name: keyof IFinanceInput;
  inputType?: "text" | "number" | "date";
  displayType?: string;
  typeSelectorName?: TPercentageNumberField;
  visibleFor: TFinanceFieldVisibility;
  show?: boolean;
}


export interface IFinanceInputsTabProps {
  form: any;
  isReadOnly: boolean;
  financeInputs: IFinanceInput;
  financeInputsHandler: (
    name: keyof IFinanceInput,
    value: IFinanceInput[keyof IFinanceInput]
  ) => void;
}