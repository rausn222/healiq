import {geoExtension, statusChange, sourcingAmendment, channelExtension, pending, approved, rejected} from "@/constants/service-requests";

export type RequestType = 
    | typeof geoExtension
    | typeof statusChange
    | typeof sourcingAmendment
    | typeof channelExtension;

export type Status = typeof pending | typeof approved | typeof rejected;

export interface IRow {
    id: string;
    type: RequestType;
    status: Status;
    title: string;
    metaLeft?: string; // e.g. CBU-50018001 or empty
    brand?: string; // e.g. Lakme
    category?: string; // e.g. Colour Cosmetics
    raisedBy: string;
    raisedAt: string;
    mstnLabel?: string; // e.g. "MSTN 100%"
    mstnTone?: "good" | "bad";
    progressDone: number;
    progressTotal: number;
}


export interface StatusButton {
    name: string;
    key: Status;
    testId: string;
    className: string;
    active: string;
}