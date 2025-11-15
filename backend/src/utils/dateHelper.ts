// Date/Time Helper Functions for Indian Standard Time (IST)

/**
 * Convert UTC timestamp to IST and format for display
 * @param utcTimestamp ISO string timestamp in UTC
 * @returns Formatted string in IST
 */
export function toIST(utcTimestamp: string): string {
    const date = new Date(utcTimestamp);

    // Convert to IST (UTC+5:30)
    return date.toLocaleString('en-IN', {
        timeZone: 'Asia/Kolkata',
        dateStyle: 'full',
        timeStyle: 'short'
    });
}

/**
 * Convert UTC timestamp to IST short format
 * @param utcTimestamp ISO string timestamp in UTC
 * @returns Short formatted string in IST (DD/MM/YYYY, HH:MM AM/PM)
 */
export function toISTShort(utcTimestamp: string): string {
    const date = new Date(utcTimestamp);

    return date.toLocaleString('en-IN', {
        timeZone: 'Asia/Kolkata',
        day: '2-digit',
        month: '2-digit',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
        hour12: true
    });
}

/**
 * Get current time in IST
 * @returns Current date/time in IST
 */
export function nowIST(): string {
    const now = new Date();

    return now.toLocaleString('en-IN', {
        timeZone: 'Asia/Kolkata',
        dateStyle: 'full',
        timeStyle: 'medium'
    });
}

/**
 * Format timestamp for audit logs in IST
 * @param utcTimestamp ISO string timestamp in UTC
 * @returns Formatted string for audit logs [YYYY-MM-DD HH:MM:SS IST]
 */
export function toISTAuditFormat(utcTimestamp: string): string {
    const date = new Date(utcTimestamp);

    // Get IST components
    const istDate = new Date(date.toLocaleString('en-US', {timeZone: 'Asia/Kolkata'}));

    const year = istDate.getFullYear();
    const month = String(istDate.getMonth() + 1).padStart(2, '0');
    const day = String(istDate.getDate()).padStart(2, '0');
    const hours = String(istDate.getHours()).padStart(2, '0');
    const minutes = String(istDate.getMinutes()).padStart(2, '0');
    const seconds = String(istDate.getSeconds()).padStart(2, '0');

    return `${year}-${month}-${day} ${hours}:${minutes}:${seconds} IST`;
}
