// LIBRARIES
import { z } from 'zod';

// LIBRARIES
import { m } from '@/lib/paraglide/messages';
import { getLocale } from '@/lib/paraglide/runtime';

// CONFIG
import { STORAGE_CONFIG } from '@/shared/features/storage/config.js';
import { PAYMENTS_CONFIG } from '@/shared/features/payments/config.js';

// UTILS
import { getCountryOptions } from '@/shared/utils/countries.js';
import { getTimeSlots } from '@/utils/getTimeSlots.js';

// SCHEMAS
import {
	accommodationBasicInfoSchema,
	accommodationLocationSchema,
	accommodationAmenitiesStepSchema,
	accommodationPhotosSchema,
	accommodationPricingSchema,
	accommodationRulesSchema,
	monthlyAccommodationPricingSchema,
	MONTHLY_CONTRACT_OPTIONS
} from '@/shared/features/accommodations/schemas/accommodationSchemas.js';
import { accommodationCancellationPolicySchema } from '@/shared/features/accommodations/schemas/cancellationPolicySchemas.js';

// DATA
import { ACCOMMODATION_TYPES } from '@/shared/features/accommodations/data/accommodationsData.js';

// TYPES
import type { FieldConfig } from '@/components/ui/custom-components/form/formTypes.js';
import type {
	EditAccommodationListingSection,
	MyAccommodationListing
} from '@/shared/features/accommodations/types/accommodationTypes.js';

export function createMyAccommodationTabListingForm(
	accommodation: MyAccommodationListing
): EditAccommodationListingSection[] {
	const monthlyRental = accommodation.monthlyRental;
	return [
		{
			id: 'basics',
			title: m['MyAccommodationPage.MyAccommodationTabListingSections.basics'](),
			description: m['MyAccommodationPage.MyAccommodationTabListingSections.basicsHint'](),
			icon: 'icon-[lucide--house]',
			group: 'property',
			schema: accommodationBasicInfoSchema.extend({ id: z.string() }),
			values: {
				type: accommodation.type,
				spaceType: accommodation.spaceType,
				maxGuests: accommodation.maxGuests,
				bedrooms: accommodation.bedrooms,
				beds: accommodation.beds,
				bathrooms: accommodation.bathrooms
			},
			fields: [
				{
					kind: 'select',
					name: 'type',
					label: m['AddAccommodationPage.AddAccommodationFormBasicInfo.type'](),
					options: ACCOMMODATION_TYPES.map((value) => ({
						value,
						label: m[`AddAccommodationPage.AddAccommodationFormBasicInfo.${value}`]()
					}))
				},
				{
					kind: 'select',
					name: 'spaceType',
					label: m['AddAccommodationPage.AddAccommodationFormBasicInfo.spaceType'](),
					options: (['entire', 'private', 'shared'] as const).map((value) => ({
						value,
						label: m[`AddAccommodationPage.AddAccommodationFormBasicInfo.${value}`]()
					}))
				},
				{
					kind: 'counter',
					name: 'maxGuests',
					label: m['AddAccommodationPage.AddAccommodationFormBasicInfo.guests'](),
					min: 1,
					max: 100
				},
				{
					kind: 'counter',
					name: 'bedrooms',
					label: m['AddAccommodationPage.AddAccommodationFormBasicInfo.bedrooms'](),
					min: 0,
					max: 100
				},
				{
					kind: 'counter',
					name: 'beds',
					label: m['AddAccommodationPage.AddAccommodationFormBasicInfo.beds'](),
					min: 1,
					max: 100
				},
				{
					kind: 'counter',
					name: 'bathrooms',
					label: m['AddAccommodationPage.AddAccommodationFormBasicInfo.bathrooms'](),
					min: 1,
					max: 100
				}
			]
		},
		{
			id: 'location',
			title: m['MyAccommodationPage.MyAccommodationTabListingSections.location'](),
			description: m['MyAccommodationPage.MyAccommodationTabListingSections.locationHint'](),
			icon: 'icon-[lucide--map-pin]',
			group: 'property',
			schema: accommodationLocationSchema.extend({ id: z.string() }),
			values: {
				address: accommodation.address,
				timeZone: accommodation.timeZone,
				latitude: accommodation.latitude,
				longitude: accommodation.longitude
			},
			fields: [
				{
					kind: 'input',
					name: 'address.street',
					label: m['Components.GoogleStreetInput.label'](),
					placeholder: m['Components.GoogleStreetInput.placeholder'](),
					required: true
				},
				{
					kind: 'input',
					name: 'address.streetNumber',
					label: m['AddAccommodationPage.AddAccommodationFormLocation.streetNumber'](),
					placeholder:
						m['AddAccommodationPage.AddAccommodationFormLocation.streetNumberPlaceholder'](),
					required: true
				},
				{
					kind: 'input',
					name: 'address.city',
					label: m['AddAccommodationPage.AddAccommodationFormLocation.city'](),
					placeholder: m['AddAccommodationPage.AddAccommodationFormLocation.cityPlaceholder'](),
					required: true
				},
				{
					kind: 'select',
					name: 'address.country',
					label: m['AddAccommodationPage.AddAccommodationFormLocation.country'](),
					options: getCountryOptions(getLocale()),
					required: true
				},
				{
					kind: 'input',
					name: 'address.postalCode',
					label: m['AddAccommodationPage.AddAccommodationFormLocation.postalCode'](),
					placeholder:
						m['AddAccommodationPage.AddAccommodationFormLocation.postalCodePlaceholder']()
				}
			]
		},
		{
			id: 'amenities',
			title: m['MyAccommodationPage.MyAccommodationTabListingSections.amenities'](),
			description: m['MyAccommodationPage.MyAccommodationTabListingSections.amenitiesHint'](),
			icon: 'icon-[lucide--wifi]',
			group: 'property',
			schema: accommodationAmenitiesStepSchema.extend({ id: z.string() }),
			values: { amenities: accommodation.amenities },
			fields: []
		},
		{
			id: 'photos',
			title: m['MyAccommodationPage.MyAccommodationTabListingSections.photos'](),
			description: m['MyAccommodationPage.MyAccommodationTabListingSections.photosHint'](),
			icon: 'icon-[lucide--images]',
			group: 'property',
			schema: accommodationPhotosSchema.extend({ id: z.string() }),
			values: {
				name: accommodation.name,
				description: accommodation.description,
				imageKeys: accommodation.imageKeys,
				imageUrls: accommodation.imageUrls
			},
			fields: [
				{
					kind: 'input',
					name: 'name',
					label: m['AddAccommodationPage.AddAccommodationFormPhotos.name'](),
					placeholder: m['AddAccommodationPage.AddAccommodationFormPhotos.namePlaceholder'](),
					maxLength: 100,
					required: true
				},
				{
					kind: 'textarea',
					name: 'description',
					label: m['AddAccommodationPage.AddAccommodationFormPhotos.description'](),
					placeholder:
						m['AddAccommodationPage.AddAccommodationFormPhotos.descriptionPlaceholder'](),
					rows: 6,
					required: true
				},
				{
					kind: 'upload',
					name: 'imageKeys',
					label: m['AddAccommodationPage.AddAccommodationForm.images'](),
					mode: 'multiple',
					accept: STORAGE_CONFIG.allowedImageTypes.join(',')
				}
			]
		},
		{
			id: 'pricing',
			title: m['MyAccommodationPage.MyAccommodationTabListingSections.pricing'](),
			description: m['MyAccommodationPage.MyAccommodationTabListingSections.pricingHint'](),
			icon: 'icon-[lucide--banknote]',
			group: 'booking',
			schema: monthlyRental
				? monthlyAccommodationPricingSchema.omit({ rentalType: true }).extend({ id: z.string() })
				: accommodationPricingSchema.safeExtend({ id: z.string() }),
			values: {
				...(monthlyRental
					? {
							monthlyPrice: monthlyRental.pricePerMonthMinor / 100,
							whiteCardProvided: monthlyRental.whiteCardProvided,
							contractRequirement: monthlyRental.contractRequirement
						}
					: {
							nightlyPrice: accommodation.pricePerNightMinor / 100,
							discountPercent: accommodation.discountBps / 100,
							weekendPrice:
								accommodation.weekendPricePerNightMinor == null
									? null
									: accommodation.weekendPricePerNightMinor / 100,
							minimumStay: accommodation.minimumStay,
							maximumStay: accommodation.maximumStay
						}),
				supportedPaymentMethods: PAYMENTS_CONFIG.onlinePaymentsEnabled
					? (accommodation.supportedPaymentMethods ?? 'cash')
					: 'cash'
			},
			fields: [
				{
					kind: 'select',
					name: 'supportedPaymentMethods',
					label: m['PaymentsFeature.supported'](),
					required: true,
					options: (PAYMENTS_CONFIG.onlinePaymentsEnabled
						? (['cash', 'online', 'both'] as const)
						: (['cash'] as const)
					).map((value) => ({
						value,
						label: m[`PaymentsFeature.supportedOptions.${value}`]()
					}))
				},
				...(monthlyRental
					? ([
							{
								kind: 'input',
								type: 'number',
								name: 'monthlyPrice',
								label: m['AddAccommodationPage.MidTermRental.monthlyPrice'](),
								description: m['AddAccommodationPage.MidTermRental.minimumStay'](),
								min: 0.01,
								max: 100000,
								step: 0.01,
								required: true
							},
							{
								kind: 'checkbox',
								name: 'whiteCardProvided',
								label: m['AddAccommodationPage.MidTermRental.whiteCard']()
							},
							{
								kind: 'select',
								name: 'contractRequirement',
								label: m['AddAccommodationPage.MidTermRental.contract'](),
								required: true,
								options: MONTHLY_CONTRACT_OPTIONS.map((value) => ({
									value,
									label: m[`AddAccommodationPage.MidTermRental.contractOptions.${value}`]()
								}))
							}
						] satisfies FieldConfig[])
					: ([
							{
								kind: 'input',
								type: 'number',
								name: 'discountPercent',
								label: m['AccommodationsFeature.Pricing.discount'](),
								description: m['AccommodationsFeature.Pricing.discountHint'](),
								min: 0,
								max: 99.99,
								step: 0.01,
								required: true
							},
							{
								kind: 'input',
								type: 'number',
								name: 'weekendPrice',
								label: m['AccommodationsFeature.Pricing.weekend'](),
								description: m['AccommodationsFeature.Pricing.weekendHint'](),
								min: 0.01,
								max: 100000,
								step: 0.01
							},
							{
								kind: 'input',
								name: 'nightlyPrice',
								type: 'number',
								label: m['AddAccommodationPage.AddAccommodationFormPricing.nightlyPrice'](),
								placeholder:
									m['AddAccommodationPage.AddAccommodationFormPricing.nightlyPricePlaceholder'](),
								min: 0.01,
								max: 100000,
								step: 0.01,
								required: true
							},
							{
								kind: 'input',
								name: 'minimumStay',
								type: 'number',
								label: m['AddAccommodationPage.AddAccommodationFormPricing.minimumStay'](),
								placeholder:
									m['AddAccommodationPage.AddAccommodationFormPricing.minimumStayPlaceholder'](),
								min: 1,
								max: 365,
								required: true
							},
							{
								kind: 'input',
								name: 'maximumStay',
								type: 'number',
								label: m['AddAccommodationPage.AddAccommodationFormPricing.maximumStay'](),
								placeholder:
									m['AddAccommodationPage.AddAccommodationFormPricing.maximumStayPlaceholder'](),
								min: 1,
								max: 365
							}
						] satisfies FieldConfig[]))
			]
		},
		{
			id: 'rules',
			title: m['MyAccommodationPage.MyAccommodationTabListingSections.rules'](),
			description: m['MyAccommodationPage.MyAccommodationTabListingSections.rulesHint'](),
			icon: 'icon-[lucide--clipboard-list]',
			group: 'booking',
			schema: accommodationRulesSchema.and(z.object({ id: z.string() })),
			values: {
				bookingMode: accommodation.bookingMode ?? 'request',
				sameDayReservation: accommodation.sameDayReservation,
				timeZone: accommodation.timeZone,
				checkInStart: accommodation.checkInStart,
				checkInEnd: accommodation.checkInEnd,
				checkOut: accommodation.checkOut,
				smokingAllowed: accommodation.smokingAllowed,
				petsAllowed: accommodation.petsAllowed,
				partiesAllowed: accommodation.partiesAllowed,
				houseRules: accommodation.houseRules
			},
			fields: [
				{
					kind: 'select',
					name: 'checkInStart',
					label: m['AddAccommodationPage.AddAccommodationFormRules.checkInStart'](),
					options: getTimeSlots()
				},
				{
					kind: 'select',
					name: 'checkInEnd',
					label: m['AddAccommodationPage.AddAccommodationFormRules.checkInEnd'](),
					options: getTimeSlots()
				},
				{
					kind: 'select',
					name: 'checkOut',
					label: m['AddAccommodationPage.AddAccommodationFormRules.checkOut'](),
					options: getTimeSlots()
				}
			]
		},
		{
			id: 'cancellation-policy',
			title: m['MyAccommodationPage.MyAccommodationTabListingSections.cancellationPolicy'](),
			description:
				m['MyAccommodationPage.MyAccommodationTabListingSections.cancellationPolicyHint'](),
			icon: 'icon-[lucide--calendar-x]',
			group: 'booking',
			schema: accommodationCancellationPolicySchema.extend({ id: z.string() }),
			values: {
				cancellationPolicy: accommodation.cancellationPolicy
			},
			fields: []
		}
	];
}
