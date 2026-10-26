// EMAILS
import { sendEmail } from '../../../emails/sendEmail.js';
import { sendBookingHostCancellationEmailTranslation } from '../../../emails/translations/sendBookingHostCancellationEmailTranslation.js';

// UTILS
import { escapeHtml } from '../../../../shared/utils/escapeHtml.js';
import { formatZonedDateTime } from '../../../../shared/features/timezone/utils/formatZonedDateTime.js';
import { formatFullName } from '../../../../shared/utils/formatFullName.js';

// DATA
import { EMAIL_DATA } from '../../../emails/data/emailData.js';

// TYPES
import type {
	BookingGuestEmailData,
	BookingGuestEmailBodyData
} from '../../../emails/types/emailTypes.js';

/** Tells the guest the host declined their request or cancelled their confirmed stay. */
export async function sendBookingHostCancellationEmail(
	ctx: Parameters<typeof sendEmail>[0],
	data: BookingGuestEmailData & { status: 'declined' | 'cancelled' }
): ReturnType<typeof sendEmail> {
	const { subject, heading, body } = sendBookingHostCancellationEmailTranslation.en;

	const { COLORS, TYPOGRAPHY } = EMAIL_DATA;

	const terms = data.booking.cancellationTerms;
	const emailHeading = heading[data.status];

	const bodyData: BookingGuestEmailBodyData & { status: typeof data.status } = {
		status: data.status,
		accommodationName: data.accommodationName,
		guestName: formatFullName(data.booking.firstName, data.booking.lastName),
		checkIn: `${formatZonedDateTime(terms.checkInAt, 'en', terms.timeZone)} (${terms.timeZone})`,
		checkOut: `${formatZonedDateTime(terms.checkOutAt, 'en', terms.timeZone)} (${terms.timeZone})`,
		adults: data.booking.adults,
		children: data.booking.children,
		url: new URL(`/book-confirmation/${data.bookingId}`, EMAIL_DATA.BRAND.URL).toString(),
		findBookingUrl: new URL('/find-booking', EMAIL_DATA.BRAND.URL).toString()
	};

	return sendEmail(ctx, {
		to: data.booking.email,
		subject: subject[data.status],
		previewText: emailHeading,
		idempotencyKey: `booking-host-${data.status}/${data.bookingId}/guest`,
		text: `${emailHeading}\n\n${body.text(bodyData)}`,
		content: `
			<h1 style="margin:0 0 16px;font-family:${TYPOGRAPHY.FONT_FAMILY};font-size:28px;line-height:36px;color:${COLORS.FOREGROUND};">${escapeHtml(emailHeading)}</h1>
			${body.html(bodyData)}
		`
	});
}
