export const MONEY_LOCALE = "en-US";
export const CENTS_PER_UNIT = 100;

export const RECORDED_STATUS = "Recorded";
export const UNCATEGORIZED_LABEL = "Uncategorized";

export const INVOICES_LOADING_MESSAGE = "Loading invoices…";
export const INVOICES_LOAD_ERROR_MESSAGE = "Could not load invoices. Check the API connection.";

// A malformed id, such as /invoices/nope, is rejected with 422: no invoice can have it.
export const INVOICE_NOT_FOUND_STATUSES: readonly number[] = [404, 422];
