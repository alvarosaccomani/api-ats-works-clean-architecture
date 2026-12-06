export interface DateConverterPort {
    toIsoStringInTimezone(date: Date, timezone: string): string | null;
}
