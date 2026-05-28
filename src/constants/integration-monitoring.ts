export const pageTitle = "Integration Monitoring";
export const defaultStatus = {
    success: 'SUCCESS',
    partial: 'PARTIAL',
    failed: 'FAILED'
};

export const pagination = {
    prevButtonLabel: "Prev",
    nextButtonLabel: "Next"
};

export const runTable = {
    headers : {
        runDate: 'Run Date',
        integration: 'Integration',
        source: 'Source',
        received: 'Received',
        successful: 'Successful',
        failed: 'Failed',
        status: 'Status',
        lastRun: 'Last Run'
    },
    viewButtonLabel: 'View'
}

export const filterStatus = {
    'all' : 'All',
    'SUCCESS': 'Success',
    'PARTIAL': 'Partial',
    'FAILED': 'Failed'
}

export const viewDetails = {
    successRateTitle: "Success Rate",
    failedRecordsTitle: "Failed Records",
    failedRecordsTableHeaders: {
        matnr: "MATNR",
        sourcefile: "Source File",
        errorMessage: "Error Message",
        timestamp: "Timestamp"
    }
}

export type RunStatus = "SUCCESS" | "PARTIAL" | "FAILED";