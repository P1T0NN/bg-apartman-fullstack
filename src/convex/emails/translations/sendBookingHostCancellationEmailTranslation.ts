// UTILS
import { escapeHtml } from '../../../shared/utils/escapeHtml.js';

// DATA
import { EMAIL_DATA } from '../data/emailData.js';

// TYPES
import type { BookingGuestEmailBodyData } from '../types/emailTypes.js';

const intro = {
	declined:
		'Your host declined your booking request. This stay is not booked. You can submit a new request, subject to current availability.',
	cancelled:
		'Your host cancelled your confirmed booking. This stay is no longer booked. We are sorry for the inconvenience.'
};

export const sendBookingHostCancellationEmailTranslation = {
	en: {
		subject: {
			declined: 'Your booking request was declined',
			cancelled: 'Your booking was cancelled by the host'
		},
		heading: {
			declined: 'Your booking request was declined',
			cancelled: 'Your booking was cancelled by the host'
		},
		body: {
			text: (data: BookingGuestEmailBodyData & { status: keyof typeof intro }) =>
				[
					intro[data.status],
					`Accommodation: ${data.accommodationName || 'Unavailable accommodation'}`,
					`Guest: ${data.guestName}`,
					`Check-in (property local time): ${data.checkIn}`,
					`Check-out (property local time): ${data.checkOut}`,
					`Guests: ${data.adults} ${data.adults === 1 ? 'adult' : 'adults'}, ${data.children} ${data.children === 1 ? 'child' : 'children'}`,
					'No payment was collected when your booking was made.',
					`View booking status: ${data.url}`,
					`For full booking details, use the same booking email to find your booking: ${data.findBookingUrl}`
				].join('\n\n'),
			html: (data: BookingGuestEmailBodyData & { status: keyof typeof intro }) => `
				<p><strong>${escapeHtml(intro[data.status])}</strong></p>
				<p>Accommodation: ${escapeHtml(data.accommodationName || 'Unavailable accommodation')}</p>
				<p>Guest: ${escapeHtml(data.guestName)}</p>
				<p>Check-in (property local time): ${escapeHtml(data.checkIn)}</p>
				<p>Check-out (property local time): ${escapeHtml(data.checkOut)}</p>
				<p>Guests: ${data.adults} ${data.adults === 1 ? 'adult' : 'adults'}, ${data.children} ${data.children === 1 ? 'child' : 'children'}</p>
				<p>No payment was collected when your booking was made.</p>
				<p style="margin:24px 0;"><a href="${escapeHtml(data.url)}" style="display:inline-block;padding:14px 28px;border-radius:8px;background-color:${EMAIL_DATA.COLORS.PRIMARY};color:${EMAIL_DATA.COLORS.PRIMARY_FOREGROUND};text-decoration:none;">View booking status</a></p>
				<p style="overflow-wrap:anywhere;">${escapeHtml(data.url)}</p>
				<p>For full booking details, <a href="${escapeHtml(data.findBookingUrl)}">find your booking</a> using the same booking email.</p>
			`
		}
	}
};
