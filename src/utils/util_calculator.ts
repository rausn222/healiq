const MONTH_NAMES = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

export const getCurrentMoc = (): { number: number; label: string } => {
    const today = new Date();
    const day = today.getDate();
    const month = today.getMonth() + 1;
    const year = today.getFullYear();

    let endMonth: number;
    let endYear: number;

    if (day >= 21) {
        endMonth = (month % 12) + 1;
        endYear = month === 12 ? year + 1 : year;
    } else {
        endMonth = month;
        endYear = year;
    }

    const mocNumber = endMonth;
    const label = `${MONTH_NAMES[endMonth - 1]} ${endYear}`;

    return { number: mocNumber, label };
};