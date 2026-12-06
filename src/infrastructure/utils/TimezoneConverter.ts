import moment from 'moment-timezone';
import { DateConverterPort } from '../../domain/shared/date-converter.port';

export class TimezoneConverter implements DateConverterPort {
    /**
     * Converts a UTC date to an ISO 8601 string in the given timezone.
     *
     * Example:
     *   input: new Date('2024-04-05T14:30:00.000Z'), 'America/Buenos_Aires'
     *   output: '2024-04-05T11:30:00.000-03:00'
     */
    static toIsoStringInTimezone(date: Date, timezone: string): string | null {
        if (!date) {
            return null;
        }

        const utcMoment = moment.utc(date);
        const localMoment = utcMoment.tz(timezone);
        return localMoment.format();
    }

    public toIsoStringInTimezone(date: Date, timezone: string): string | null {
        return TimezoneConverter.toIsoStringInTimezone(date, timezone);
    }
}

export const timezoneConverter: DateConverterPort = new TimezoneConverter();
