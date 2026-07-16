import {useState} from "react";
import {TNCDDataField} from "@/../shared/types/amendment-request";
import {formatDateForInput} from "@/utils/paidbible_utils";

interface IUseNetworkChangeDateAmendment{
    networkChangeDate: string | null;
}


export const getNextCycleDate = (date: string | null ): string | null => {
    if (!date) return null;
    const inputDate = typeof date === "string" ? new Date(date) : date;
    const year = inputDate.getFullYear();
    const month = inputDate.getMonth(); // 0 based month
    const day = inputDate.getDate();
    const resultDate = day <= 20 ? new Date(year, month, 21) : new Date(year, month + 1, 21);
    return formatDateForInput(resultDate);
};




export const useNetworkChangeDateAmendment = ({networkChangeDate}: IUseNetworkChangeDateAmendment) => {
    const currentNetworkChangeDate = networkChangeDate;
    const requestedNetworkChangeDate = getNextCycleDate(networkChangeDate);
    const [requestedNCDate, setRequestedNCDate] = useState<TNCDDataField>(requestedNetworkChangeDate);
    const [effectiveDate, setEffectiveDate] = useState<TNCDDataField>(null);
    const [clearanceNote, setClearanceNote] = useState<string>("");
    const [businessJustification, setBusinessJustification] = useState<string>("");


    return {
        currentNetworkChangeDate, requestedNetworkChangeDate,
        requestedNCDate, effectiveDate, clearanceNote, businessJustification,
        setRequestedNCDate, setEffectiveDate, setClearanceNote, 
        setBusinessJustification
    }
}