# Project coding rules and reuse map

Domain map for this accommodation marketplace: routes, feature pieces, Convex
tables and functions, and the business rules that go with them. Global
engineering rules live in [`CodingRules.md`](./CodingRules.md); read that one
first. Longer domain notes are [`BookingPageDesign.md`](./BookingPageDesign.md)
and [`InfiniteScrollingSystemDesign.md`](./InfiniteScrollingSystemDesign.md).

## Routes

- `/` is the public home page (search hero, public loyalty section at `#loyalty`,
  and newsletter). The `(app)` layout composes a non-sticky loyalty announcement
  above public browsing headers, linking to the localized homepage section.
  Its component is `components/ui/custom-components/header/header-announcement.svelte`
  (`HeaderAnnouncement`), with copy under `Components.HeaderAnnouncement`.
  It excludes account-access, booking checkout and confirmation pages; protected
  and admin layouts do not inherit it. Public loyalty copy reads shared
  `LOYALTY_MEMBER_DISCOUNT` and `LOYALTY_LEVELS`: it leads with free sign-up and
  the member price, then presents levels as extra services (member card first,
  via `root/loyalty-section/loyalty-member-item.svelte`). It explains qualifying
  stays and property-specific availability, and is shown only while
  `LOYALTY_CONFIG.BOOKING_ENABLED` is true.
- `/loyalty-program` is the shareable public loyalty landing page (404 while
  `LOYALTY_CONFIG.BOOKING_ENABLED` is false), with no announcement bar. Its components live under
  `components/pages/(unprotected)/loyalty-program`; the FAQ is shared with the
  homepage through `features/loyalty/components/loyalty-faq`.
- `/login` renders the `/sign-in` page under a second URL; keep them identical.
- `(app)/(unprotected)` contains the map search, accommodation detail, booking
  checkout and confirmation, feedback, sign-in, sign-up, verify-email, and
  forgot-password screens. `/find-booking` composes a static header and the shared
  `Form` for requesting a recovery email; `/contact` and `/help` are placeholders.
- `(app)/(protected)` contains the shared `/settings` account screen, the guest
  favorites and my-bookings screens, and the host add-accommodation,
  my-accommodations, bookings, and dashboard screens; its server layout owns the
  authentication redirect and its `+layout@.svelte` owns the workspace shell. `/guest/claim-booking` previews and
  explicitly claims an unowned recovered booking after authentication;
  `/guest/my-bookings/[id]` remains an empty placeholder. `/host/dashboard` shows
  real host-scoped booking counts, gross booked value and its daily chart,
  outstanding and paid booking fees, plus a
  pending-booking notice linking to `/host/bookings?status=pending`.
- `/admin` contains users, user detail, feedback, newsletters, and audit logs;
  `/admin/dashboard` shows collected flat-fee and booking-fee revenue, booking totals, cancellation
  rates and a revenue chart; `/admin/accommodations` manages listings and billing. Its
  server layout owns authentication and admin-role redirects.
- `/api/auth/[...all]` is the Better Auth HTTP handler. `/api/geocode` is the
  authenticated Google Geocoding proxy; `/api/places/autocomplete` and
  `/api/places/[placeId]` are the Places proxies. `hooks.server.ts` injects the
  Convex token and sanitizes unexpected/validation errors.

## Domain feature pieces

- `/guest/benefits` reads the authenticated guest's lifetime progress via
  `fetchMyBenefits`. It shows real levels, next-milestone progress and thresholds
  at 2, 5 and 8 completed qualifying stays. Booking history stays in My bookings.
- Every signed-in account is a member: `LOYALTY_MEMBER_DISCOUNT` (30%) applies
  from the first booking at participating, non-monthly properties, including
  level 0. Levels add only services (parking at 1, breakfast for up to two at 2,
  all-guest breakfast and spa at 3) and never change the percentage.
  `getBookingBenefitsContext` returns null services for anonymous callers, so
  anonymous quotes and bookings keep the property price. Frozen benefits may
  carry `level: 0`; receipts and emails label them as member benefits.
- `shared/features/loyalty` owns thresholds, rewards and integer-cent pricing.
  `getLoyaltyLevel` maps lifetime counts to levels. `LOYALTY_CONFIG` enables live
  rewards with the approved `best` mode: apply one discount, preserving available
  services even when property and loyalty rates tie. Existing sequential-pricing
  support is retained for frozen receipts; new quotes use the best discount.
- My accommodations has a bulk New Year's Eve price card
  (`my-accommodations-new-year-price.svelte`). `setNewYearPrices` sets or, with
  `null`, resets the `accommodationDatePrices` row for 31 December (the local year
  of each property's time zone) on every nightly, non-deleted listing the host owns,
  100 per transaction with `continueNewYearPrices` scheduled for the rest. It skips
  listings whose discount would make the night free; bookings keep frozen prices.
- `loyaltyMemberships` stores owner-scoped counts, required level and nullable
  join date. The join date is set only when Level 1 is reached and never expires.
  `awardLoyaltyStay` updates membership and the booking's credit marker together,
  so retries and concurrent completion cannot duplicate credit.
- Required `bookings.loyaltyStatus` freezes participation at creation: pending,
  ineligible or credited. Benefits apply to new bookings after a level is earned.
  Existing prices and reward receipts never change when progress increases.
- `completeBookingsCron` finishes confirmed stays after frozen checkout time,
  every minute in batches of 25 with scheduled continuation. Shared
  `completeBooking` also covers manual host/admin completion. Neither payment
  verification nor manual completion is required for automatic loyalty credit.
  Pending, cancelled, declined and expired bookings earn no credit.
- Anonymous bookings earn credit only after verified account linking;
  `claimBooking` invokes the same exactly-once award helper for completed stays.
  Account deletion removes membership. No public membership-write endpoint exists.
- Required admin-owned `accommodations.loyaltyEligible` controls participation.
  New listings/seed listings default to false; host create/update inputs exclude
  it and `loyaltyServices`. Admin rows expose participation and service controls
  through `updateAccommodationLoyaltyForAdmin`. Missing service commitments grant
  no parking/breakfast/spa. Level 2 breakfast covers at most two booked guests;
  Level 3 covers all.
- `backfillLoyalty` initialized eligibility across 101 development properties and
  ineligible status across 394 bookings, then the fields were made required. No
  historical stays were credited. Membership-level migration is also registered.
- Search ranks loyalty listings first for Recommended and both price sorts (not
  guest rating). Ascending indexes use `searchRank` (0 loyalty, 1 otherwise,
  written only by create/seed/admin loyalty toggle); price-desc uses
  `loyaltyEligible` because one index scans one direction. After deploying, run
  `bunx convex run migrations/migrations:run "{fn:'migrations/backfillLoyalty:backfillAccommodationSearchRank'}"`,
  then the field can be made required.
- Reactive booking quotes and reusable service displays live under
  `features/loyalty`. Anonymous bookings get no discounts; cash/card use the same
  rules. `createBooking` recomputes and validates price and services, freezes
  accepted rewards in `cancellationTerms.loyaltyBenefits`, and bases commission on
  the final total. Checkout, receipts, guest/host details and emails reuse that
  snapshot rather than current listing or membership terms.

| Area                  | Existing pieces and intended use                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                        |
| --------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Accommodation form    | `add-accommodation-form.svelte` composes seven editing steps plus Review, including the shared Cancellation Policy editor after House Rules. `useAccommodationForm.svelte.ts` owns values, step, `furthestStep`, and per-step `validate`, shared through `accommodationFormContext.ts`; the Continue button calls `validate`, which selects the step schema and calls `safeParse`. `saveAccommodationSchema` validates listing details; `createAccommodationSchema` additionally requires the billing plan for creation. The location step uses `google-street-input.svelte` (Places proxy, `kind: 'street'`, two characters and a 300 ms debounce) and loads `google-map.svelte` with the authenticated `/api/geocode` proxy. `accommodation-amenities` and `useAmenityDialog.svelte.ts` commit only on Save. The upload field stays mounted to keep previews; the final Create/Publish action uploads photos and calls `createAccommodation` (no drafts).                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                             |
| My-accommodation work | `my-accommodation-header.svelte` renders the owner summary from a live `useQuery(fetchMyAccommodation)` in `[id]/+page.svelte` (`ssr = false`), on the shared authenticated client so token refresh is handled there (a separate browser token fetch once showed not-found until re-login). The page shows `loading/my-accommodation-loading.svelte` while pending and `ErrorComponent` on a failed read. Convex validates IDs and ownership; only a missing or foreign record renders the not-found view. The listing tab retains its live query. The listing tab (`fetchMyAccommodationListing`) renders sections from `myAccommodationTabListingForm.ts` and saves through `updateAccommodation`; the calendar composes shadcn-svelte RangeCalendar parts with the Bits UI root for month navigation, Today and range selection. It opens on the current property-local month with no preselected range; `minValue` is today in the accommodation timezone. `fetchMyAccommodationCalendar` supplies real confirmed reservations and manual blocked nights for the visible month. Confirmed nights cannot be selected or crossed; manual blocks remain selectable for unblocking. The selected-dates panel performs explicit Block/Unblock actions with at most 30 inclusive nights and explains pending-request behavior. Loading or failed reads disable date selection while month navigation remains available. Settings owns accommodation fee changes and visibility controls. Billing owns the current billing summary and paginated fee payment history; checkout cancellation returns to `?tab=billing`.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                           |
| Map search            | `useSearchAccommodations.svelte.ts` is one-shot cursor pagination (plain `client.query`, no live subscription, no `$effect`), loaded by an attachment when location, bounds, guests/rooms, applied stay filters, or sign-in state change. Both list and map queries use `buildAccommodationSearchQuery` and the validated `stayFilters`: inclusive decimal price range converted to minor units, exact property type, bedroom/bed/bathroom minimums, and all selected amenities (additional amenities are allowed). Applying or clearing filters resets list pagination and clears map pins; viewport changes retain those filters. `search-map.svelte` reports viewport bounds and moving state; `accommodation-card.svelte` renders rows and highlights hovered pins. `features/accommodations/hooks/useSortAccommodations.svelte.ts` and `searchContext.ts` share criteria and map state; selected-filter labels live in `search-filters-selected.svelte`; `search-toolbar/search-toolbar-sort-select.svelte` declares sort options and is reused by the desktop page and mobile toolbar; `search-filters.svelte` owns the filter button and `NativeDialog` trigger, composes `search-filters-price.svelte`, `search-filters-type.svelte`, `search-filters-room-count.svelte`, `search-filters-amenities.svelte`, and the clear/apply button components. Price and type edit bound draft fields; clear replaces only the draft. Apply owns its handler, uses native form validity plus the price-range guard, and closes only after applying. Type options come from `ACCOMMODATION_FILTER_DEFS`; translations follow each component name. `search-filters-amenities.svelte` owns the bound amenity draft, popular options and additional count, and reuses the eight `POPULAR_AMENITY_KEYS`, `AccommodationAmenityItem`, and the nested `AccommodationAmenitiesDialog`; editor Save changes only the filter draft, Cancel discards editor changes, and only Show results applies search criteria. Cancellation, pets, and guest ratings are omitted; `search-toolbar/search-toolbar.svelte` owns mobile sorting and the map toggle. |
| Favorites             | `useFavorites.svelte.ts` (shared through `favoritesContext.ts`) overlays optimistic per-viewer overrides on the server `seedIds`, rolls back with a toast on failure, and calls `updateFavoriteStatus`. `favorite-button.svelte` sends visitors to `onAuthRequired` instead of a mutation.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                              |
| Booking checkout      | `book-checkout.svelte` owns typed checkout values and `handleBookAccommodation`; both Book buttons call it directly without Form or an HTML form. `book-checkout-form.svelte` binds controls, inline errors and `booking-stay-dates.svelte`. The handler validates with current property-local time, retains guest identity and prevents repeated creation after navigation failure; `createBookingSchema(limits)` re-validates dates, stay limits, and capacity against the stored listing. The confirmation page reads `fetchBookingConfirmation` by booking id; `/guest/my-bookings` uses `fetchMyBookings`. There is no availability hold or payment yet.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                           |
| Host bookings         | `/host/bookings` renders `fetchHostBookings` in a `DataTable` with `TabsUrl` status tabs driven by the `status` URL parameter, guest/stay/accommodation/status columns, with request age under the guest name and visible special-request markers, context-aware row actions, and a details dialog. `host-bookings-item-actions/` composes `host-bookings-confirm-button.svelte` and `host-bookings-cancel-button.svelte` (each owns its `NativeDialog`); all three confirm, decline, complete, or cancel through `updateBookingStatus`.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                |
| Account settings      | `/settings` groups Profile (name via `authClient.updateUser` + verified-email status), Security (password dialog via `changePassword`, active sessions via `listSessions`/`revokeSession`/`revokeOtherSessions`), Payouts (host payout setup), and a danger zone (`deleteUser` with the `sendDeleteAccountVerification` email; the user record deletion runs the existing `cleanupDeletedUserData` trigger). Uses per-section explicit saves and typed-email confirmation.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                              |
| Feedback inbox        | `/feedback` submits `createFeedback`; admin `/admin/feedback` lists `fetchFeedbacksAdmin` with `FEEDBACK_FILTER_DEFS` and triages in `resolve-feedback-dialog.svelte` through `updateFeedbackStatus`.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                   |
| Newsletter signup     | `newsletters-section.svelte` renders `createNewsletterFields()` and submits the captcha-protected `subscribeToNewsletter` action, which always resolves after a fixed minimum delay; admin `/admin/newsletters` lists `fetchNewslettersAdmin`.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                          |
| Guest continuity      | `useGuestLocal.svelte.ts` owns the browser's untrusted guest id (`GUESTS_CONFIG.STORAGE_KEY`, `crypto.randomUUID`); it is continuity only and never authorizes access, so email recovery works without it.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                              |

The My accommodations page renders a desktop `DataTable` at 1280px and above
and a compact `DataList` below that width. Both render `my-accommodation-item.svelte`
with the same query, search, filters and pagination. Columns show property identity,
derived public visibility, accepted fee plan, nightly price, paid-until date and
Pay now/Manage actions. Its shared skeleton lives in `loading/my-accommodation-item-loading.svelte`.

The host bookings page renders a desktop `DataTable` at 1280px and above and
a stacked `DataList` below that width. Both compose `host-bookings-item.svelte`
and share one query and pagination state.
Search and newest/oldest sort sit together. Hosts can archive only cancelled,
declined, expired or completed bookings, after confirmation. `archiveBooking` verifies the
authenticated host and allowed status, then sets `hostArchivedAt` once without
changing the booking status or receipt. Archiving hides the booking from host
lists, status filters and search; guest records and admin access are retained.
The timestamp is absent on unarchived bookings, including existing records, so
no data backfill is necessary. Host compound indexes and the guest-search index
exclude archived rows before pagination. No separate archive table, archive view
or restore action is provided.

The guest bookings list uses `my-booking-item.svelte` and
`loading/my-booking-item-loading.svelte`, with translations under
`MyBookingsPage.MyBookingItem` and `MyBookingsPage.MyBookingItemLoading`.
`fetchMyBookings` enriches only its owner-scoped page through `enrichBookingPage`
with the published accommodation name, city, country and cover URL. Removed
listings retain their booking with a null accommodation summary. Property,
status and dates remain visible; guest details use a native disclosure.

## Verified booking reviews

- Review constants live in `src/shared/features/reviews/config.ts`; shared
  eligibility and deadline logic live in `utils/canReviewBooking.ts` and
  `utils/getReviewDeadline.ts`. `schemas/reviewSchemas.ts` contains validation
  schemas only. Both browser and Convex callers import the owning module directly.
- `ReviewDialog` in `src/features/reviews/components/review-dialog` opens the
  review form in the existing `NativeDialog`. The primary Leave a review action
  sits in eligible completed-booking card footers; accommodation eligible-stay
  actions open the same dialog. There is no separate review-writing route.
  Trigger and Cancel buttons use native `commandfor` commands; dialog events
  initialize and unmount the form, while successful publication calls `close`.
  The dialog shows the property, stay dates and deadline, mounts the form only
  when opened, disables cancellation while submitting and closes after publishing.
  Already-reviewed stays open `MyReviewDetailsDialog` through a native command button.
  Its dialog, header and content live under the My reviews page's
  `my-review-details-dialog` folder; its skeleton lives in that page's `loading`
  folder. Translation keys use `MyReviewsPage.MyReviewDetailsDialog`,
  `MyReviewDetailsDialogHeader` and `MyReviewDetailsDialogContent`.
  The dialog queries the caller's review only while open when only its ID is
  available; My reviews items pass their existing full data without another fetch.
  Clicking an item or its View review button opens the same read-only dialog.
  There is no separate review-detail route.
  `/guest/my-reviews` lists the caller's submitted reviews, newest first, using
  indexed cursor pagination, including hidden reviews. The guest sidebar links
  to the list; the booking-card view action opens the detail dialog. `ReviewDialog` composes the
  existing `Form`, native rating radios, text input, preview and publish action.
- One review is allowed per completed booking, with no lifetime limit on
  repeat stays. The window opens at the booking's frozen checkout instant and
  ends at property-local midnight 90 calendar days after its checkout date.
  Guests cannot edit a review.
- `Complete stay` means the host attests that the guest checked in, stayed and
  departed. The confirmation dialog states this explicitly. The shared
  `completeBooking` helper rejects any booking that is not confirmed or whose
  frozen checkout instant has not arrived. It records `completedAt`, `completedBy`
  and optional support `completionNote`; there is no automatic completion based
  on elapsed dates. Existing completed bookings remain reviewable within the window.
- `bookings.reviewId` is optional and remains set after moderation. The
  compound `by_owner_id_accommodation_id_status_review_id_check_out_at` index
  finds a viewer's completed, unreviewed stays within the review window without
  scanning their booking history. `useClock` refreshes the UI every minute
  and on tab visibility changes. The refresh argument does not authorize reviews;
  queries and writes check the server clock against frozen booking timing.
- `reviews` stores `bookingId`, `accommodationId`, server-derived `ownerId`,
  public first-name snapshot, stay month, rating (integer 1–5), plain-text comment
  (1–2,000 trimmed characters), visibility and optional moderation metadata.
  Indexes cover booking uniqueness, author history, public property/status/date ordering,
  property/status/rating filters and admin status lists.
- `createReview` checks authenticated booking ownership, completed-stay dates,
  the server-clock deadline, published listing availability and self-review
  exclusion. It checks `by_booking_id` and inserts the review, records the
  booking receipt and updates the aggregate in one mutation. The index is not
  itself a uniqueness constraint. No guest edit/delete endpoint exists.
- `reviewsAggregate` uses the existing `@convex-dev/aggregate` dependency,
  namespace = accommodation ID, key = rating and sum = rating. Only published
  reviews are inserted. `getAccommodationReviewSummary` reads counts per rating
  and the sum (batched `getAccommodationReviewSummaries` serves search pages);
  hiding/restoring a review updates the aggregate in the same mutation.
- `fetchPublicAccommodation` includes `reviews` (the review summary). Public review pages
  return only ID, publication time, first name, stay month, rating and comment;
  booking IDs, author IDs and moderation details remain private.
- Public accommodation UI links the title's rating/count and Reviews navigation
  to `#reviews`, placed after amenities and before location. Detailed queries
  mount near the viewport through `useObserver` (`rootMargin: '300px'`), which
  latches visibility on first intersection and disconnects its observer.
  The initial preview has six newest reviews; Show all
  switches to ten-row cursor pages. Rating distribution is visible above five
  reviews and filters one star value at a time. Long comments expand inline.
  The shared `Reviews` component receives the list through a `reviews` snippet;
  `AccommodationReviews` owns the accommodation query and pagination under the
  accommodation page components. `AccommodationReviewsItem` renders public
  review content and is also reused by admin moderation. Their translations
  live under `AccommodationPage.AccommodationReviews` and
  `AccommodationPage.AccommodationReviewsItem`. Eligible-stay actions remain in
  `AccommodationReviewBookings` and `AccommodationReviewBookingItem`.
- `getReviewPage` composes the existing pagination helper and caps requests at
  20 requested items, 40 rows read and 128 KiB read, preserving smaller caller
  budgets and native cursor fields. Aggregate totals are attached only to
  unfiltered public lists. Browser memory retains one review page.
- `/admin/accommodations` uses `DataTable`, `useSearch`, `useFilters` and
  `useConvexPagination`, with name search and publication, fee-plan and billing-status
  filters. Page components live under `components/pages/admin/accommodations`, with
  skeletons under `loading`. The plural `admin-accommodations-*` header, item
  and fee-dialog components have matching folders. Dialog fields own their draft; the save button validates it with
  `adminAccommodationsFeeDialogFormSchema.safeParse` before mutations and toasts.
  The editor is recreated on opening to load current terms. `fetchAccommodationsAdmin` is an admin query returning
  only management fields. `updateAccommodationFeeForAdmin` bypasses host fee locks
  while validating coherent terms and periods. `grantFreeAccommodationFeeForAdmin`
  alone grants `free` terms; required nullable `billingPeriodEndsAt` sets the
  deadline or permanent access. Matching-period internal expiry restores catalog
  booking fees and preserves publish/pause status. Free plans are excluded from
  host creation and host plan selection. No new optional billing fields are needed. Admin refunds target recorded
  payments through `accommodationFeePayments/mutations/refundAccommodationFee`.
  The dialog freezes the payment ID and refundable amount; server checks admin
  identity and remaining balance. Only verified full refunds revoke the matching
  still-current paid period. Development-simulation receipts on the development
  deployment complete through `requestFeeRefund` and `applyFeeRefund` in one
  transaction. The request records the admin and checks the reviewed balance;
  the shared application updates receipt status and earnings. A current-period
  full refund sets `billingStatus: 'pending_payment'` and clears its expiry,
  preserving the host's publish choice. Public visibility then becomes false and
  the host can pay again. Existing bookings and newer paid periods are preserved.
  Other providers return `FEE_REFUND_NOT_SUPPORTED` until actual refund submission
  is connected; they are never marked refunded without confirmation. The dialog
  disables confirmation while pending and uses the shared success/error toasts.
  The legacy payment/refund simulation flag remains false.

- `/admin/reviews` provides indexed cursor moderation with required reasons,
  reversible hide/restore, and `completeBookingAdmin` for support-confirmed
  checkout disputes. Admin and host completion share the same lifecycle/time
  guards. Hidden reviews remain visible to their author and administrators,
  cannot be replaced, and do not contribute to public scores.
- Review endpoints live under `api.tables.reviews`: mutations `createReview`,
  `updateReviewVisibility`; queries `fetchAccommodationReviews`,
  `fetchEligibleReviewBookings`, `fetchBookingReview`, `fetchReviewsAdmin`.
  Author receipt queries `fetchMyReviews` and `fetchMyReview` derive ownership
  from identity and return only review content, visibility and stay context;
  they never expose account IDs or moderation metadata. Removed listings retain
  their receipt with a null accommodation name, and unavailable or foreign
  review IDs return null.
  Anonymous bookings must be securely claimed before becoming reviewable;
  `/guest/claim-booking` performs this explicitly; existing completion and
  90-day review eligibility rules still apply after claiming.

## Search sorting

- List search accepts only `recommended`, `price-asc`, `price-desc`, `guest-rating`;
  ordering is selected by the server before bounded cursor pagination. Filters
  restrict the results in every sort mode.
- `convex/sorting/calculateRecommendationScore.ts` is the reusable calculation.
  Accommodation query strategies live in `getAccommodationsByRecommendedSort`,
  `getAccommodationsByPriceSort`, and `getAccommodationsByGuestRatingSort`.
  Recommendation uses the published-review
  aggregate, a neutral 3/5 baseline with five reviews of prior weight (settings
  in `ACCOMMODATION_CONFIG`), then cheaper nightly prices, then creation time.
- The required server-owned `recommendationSortKey` stores the negative score
  so ascending index ordering can combine higher scores with lower prices.
  It is excluded from all frontend responses and listing create/update inputs.
  New listings start at the baseline; review creation, moderation, and review
  seed/cleanup refresh it transactionally after updating the review aggregate.
- Guest rating orders the public average descending, then published review count descending.
  The required server-owned `guestRatingAverage` is zero below `MIN_RATING_REVIEWS`;
  `guestReviewCount` stores the published count. Both are excluded from frontend
  responses and listing inputs. `updateAccommodationReviewSortKeys` refreshes all
  review sort fields in the same transaction as review creation/moderation/seeding.
- Price, recommendation, and guest-rating indexes cover global viewport, country, and city
  scopes separately. Sorted viewports scan the ordering index with bounded
  latitude/longitude filters; map pins retain their geographic index. Add
  spatial partitions if sorted viewport scans become costly at larger scale.
- `useSortAccommodations` reads the selected sort reactively from `?sort=`
  through `useSearchParams`, which also owns shallow URL writes with push
  history and Back/Forward updates. Missing or invalid values use Recommended;
  selecting Recommended removes the parameter. Stay filters and dialog drafts
  remain local, and applying a draft preserves the current URL sort.
- List and map request keys are separate: changing only sort resets list
  pagination without refetching map pins. Changing filters resets both.
- After deploying the optional fields and indexes, backfill existing listings:
  `bunx convex run migrations/migrations:run "{fn:'migrations/backfillAccommodationRecommendationScores:backfillAccommodationRecommendationScores',batchSize:50,reset:true}"`.
  The development backfill is complete and the fields are now required. For any
  deployment with legacy rows, first deploy the field as optional, run this
  backfill to completion, then deploy the required validator. If the baseline
  settings change, rerun with `reset: true`.

## Convex data model

`src/convex/schema.ts` registers the app tables; each table lives under
`src/convex/tables/<table>/schema.ts` unless noted. Money is integer minor units
in `COMPANY_DATA.CURRENCY` (EUR); accommodation photos are ordered R2 keys.

- `accommodations`: `ownerId` (set server-side), name, description, `type`
  (`ACCOMMODATION_TYPES`), `spaceType` (`entire`/`private`/`shared`), `address`
  (street, streetNumber, city, optional postalCode, country),
  `latitude`/`longitude`, guests/bedrooms/beds/bathrooms, `pricePerNightMinor`,
  `amenities` (`AMENITY_KEYS`), `imageKeys` (first image is the cover),
  check-in/out `HH:mm` slots, `minimumStay`/`maximumStay`,
  smoking/pets/parties, `houseRules`, `status` (`published`), `updatedAt`.
  Indexes `by_owner_id`, `by_owner_id_type`, `by_address_country_city`,
  `by_latitude`; search index `search_name` on name with `ownerId`/`type`
  filter fields. Booking-fee listings publish on creation; flat-fee listings stay
  unpublished until payment. Public detail reads and favorites require `status: 'published'`. `saveAccommodationSchema` validates
  every create/update; photo lists need at least five claimed, duplicate-free
  upload keys.
- `accommodationBlockedDates`: required `accommodationId` and ISO `date`, one
  row per manual blocked night. The composite `by_accommodation_id_date` index
  supports exact writes and bounded calendar windows; absence means unblocked.
- `bookings`: `accommodationId`, guest contact and stay fields, `status`
  (`BOOKING_STATUSES`: pending/confirmed/declined/cancelled/expired/completed; new
  requests start `pending`, instant bookings start `confirmed`), optional `ownerId` (set server-side for a
  signed-in guest; anonymous bookings stay claimable), `hostId` (owner of the
  booked accommodation, copied at creation; powers the host bookings page), and
  `searchText` (lowercased `"<lastName> <email>"`). Indexes `by_owner_id`,
  `by_host_id`, and `by_host_id_status`; search index `search_guest` with
  `ownerId`/`hostId`/`status` filter fields. `createBooking` re-checks the stay
  (past date, min/max stay, capacity) against the stored listing, writes
  `searchText`, and counts owned bookings in `bookingOwnerAggregate`;
  `updateBookingStatus` allows only `BOOKING_STATUS_TRANSITIONS` changes for the
  booking's own host. New requests store `requestExpiresAt`; expiration records
  `expiredAt`. The `by_status_request_expires_at` index
  supports bounded legacy deadline initialization and due-request processing.
  Accommodations store `bookingMode` (`request` or `instant`); absence on a legacy
  listing means `request`. New saves write an explicit mode. Add/edit select it
  in Booking & house rules, using the shared `AccommodationBookingModeField` and
  its professional recommendation to use host approval. The detail sidebar and
  checkout use `AccommodationBookingMode` with text alongside the icon, while
  guest cards show it only for instant listings; checkout labels its final action
  according to confirmation timing.
  `createBooking` reads the authoritative listing mode and snapshots it on the
  booking. `expectedBookingMode` prevents a stale checkout from silently accepting
  a different method; instant booking requires explicit instant consent. Legacy
  request callers may omit the argument. Later listing edits never change an
  existing booking's lifecycle or frozen mode. Instant bookings have no request
  deadline and are outside the expiry cron. Confirmation screens show actual status.
  `checkBookingAvailability` reads the indexed confirmed inventory in the same
  transaction as creating a booking or confirming a request. It rejects overlapping
  frozen timestamp intervals, allows adjacent stays without overlap and releases cancelled
  dates. Pending requests do not hold inventory; multiple requests may coexist,
  but only one overlapping stay can be confirmed. Requests also reject already
  confirmed dates on submission. The `by_accommodation_id_status_check_out_at`
  index bounds the read to 1,001 candidates, rejecting incomplete checks above
  `BOOKINGS_CONFIG.AVAILABILITY_CHECK_LIMIT` (1,000). Convex transaction conflicts
  retry concurrent confirmations against committed bookings. Manual blocks are implemented in `accommodationBlockedDates`: one required
  `accommodationId` and ISO `date` per blocked night, indexed together.
  `blockDates`/`unblockDates` authorize the listing owner and atomically apply
  1?30 inclusive property-local dates, starting today or later. Blocking rejects
  confirmed overlap before writing; pending requests stay pending, return an
  overlap warning count, and cannot be confirmed until their nights are unblocked.
  Unblocking deletes only manual rows. Idempotent exact indexed reads prevent
  duplicate nights under concurrent mutations. Guest stays check manual blocks
  over `[checkInDate, checkOutDate)`, including legacy daytime occupancy.
  Calendar queries return only blocked dates and confirmed date ranges, never
  guest/contact data; incomplete reads are rejected instead of truncated.
  `fetchPublicAccommodation` always includes `availability`, passed through
  checkout to `booking-stay-dates`; `keepPreviousData` preserves form state
  while stale availability is disabled.
  Its RangeCalendar marks booked/blocked nights as red crossed-out squares,
  disabling arrival and stays over them while allowing valid checkout on one.
  The legend explains that exception; availability is rechecked on submission. External calendars and preparation buffers
  are not implemented.
  All new bookings require departure on a later calendar date than arrival and
  enforce overnight minimum/maximum nights. Single-day/day-use stays are retired.
  `sameDayReservation` is a required boolean, defaulting to false on new drafts,
  and allows arrival on the property's current local date only when submitted
  strictly before check-in starts. Server time and the property's timezone are
  authoritative. Availability, capacity, house rules and host approval still apply.
  Add/edit forms use a plain form switch and explain the cutoff and restrictions;
  accommodation detail and checkout show the same policy and overnight requirement.
  `migrations/removeSingleDayReservations` removes `singleDayReservation`,
  `dayUseStart`, `dayUseEnd` and `pricePerDayUseMinor` from accommodations in bounded,
  resumable batches. Deploy those fields as optional with the overnight-only
  writers first, run cleanup to completion, then remove them from the schema.
  Existing bookings retain frozen stay type, daytime fee, policy and timestamps
  for historical display, cancellation, approval and availability checks.
  Host approval expires at the earlier of the response deadline or saved arrival.
- Booking recovery foundation (Chunk 1 of `FindABookingSystemDesign.md`):
  booking email is trimmed/lowercased on creation and indexed by
  `by_email_check_out_date`. `migrations/backfillBookingEmails` normalizes
  existing email and search text in resumable batches, preserving ownership,
  lifecycle and aggregate keys. Run the backfill before enabling recovery.
  `bookingRecoveryTokens` stores SHA-256 token hashes, normalized email,
  expiry and optional consumption time; `bookingRecoverySessions` stores
  separate session-secret hashes, email scope and expiry. Secret indexes
  support exact lookup. Individual internal callable files live under
  `tables/bookingRecoveryTokens` and `tables/bookingRecoverySessions`.
  They generate secure 32-byte secrets and issue reusable 15-minute tokens. The original exchange
  and session callables have been removed; compatibility table schemas remain for stored data.
  Lifetimes live in shared `bookings/config.ts`; the credential-format schema
  lives in shared `bookingsRecoveryTokens/schemas` and validates recovery link credentials.
  Shared `utils/secrets.ts` owns secure generation and SHA-256 hashing.
  These grants never sign in or claim a booking. Chunk 2 adds public
  `requestBookingRecoveryLink` under `bookingRecoveryTokens/actions`, using its
  shared operation schema, a silent global limit, hashed normalized-email
  cooldown/hourly limits and a uniform `null` acknowledgement for valid requests.
  Destination limit functions live in
  `bookingRecoveryTokens/ratelimiting/bookingRecoveryTokenRateLimits.ts`.
  Bucket names and policies are centralized in `rateLimits/bookingRecoveryRateLimits.ts`;
  the request action passes its imported policy to the existing action builder.
  It queues internal `deliverBookingRecoveryLink` without looking up bookings or
  waiting for Resend; that action issues a token only for matching bookings and
  uses the existing email sender. Provider failures log a fixed message without
  credentials or recipient details. The frontend passes `locale: getLocale()`;
  request validation forwards it through queued delivery to the email helper.
  `emails/translations/sendBookingRecoveryEmailTranslation.ts` supplies
  handwritten HTML/plain-text copy with English fallback. No Paraglide imports
  enter Convex; `utils/getTranslationLocale.ts` selects copy from the dictionary.
  The existing action builder accepts `rateLimit` options
  and enforces the global limit before the handler. The first review step of
  Chunk 3 connects `/find-booking` using the existing shared `Form`, one email
  field, the request schema and `locale: getLocale()`. `functionType="action"`
  calls the existing recovery request action; Form handles validation, pending
  state, errors and the generic success toast. The form also displays that same
  acknowledgement in a visible `role="status"` message after success, clearing it
  when the input changes, and uses a translated email placeholder. Its header has no state or props.
  `useSearchParams` reads the optional URL token. When present, keyed
  `FindBookingDetails` uses `useConvexPagination` with the public
  `bookings/queries/fetchBooking` query with an optional token. The query
  validates and hashes the token, checks expiry on execution and scopes bounded
  `by_email_check_out_date` pagination to the verified email. Only guest-facing
  fields are returned; invalid token access returns `null`. Without a token, the query requires identity and paginates only that account's owned bookings through `by_owner_id`; an invalid supplied token never falls back to owner access. The component checks live
  loading/error/null results before rendering potentially cached pagination data.
  Shared pagination supports nullable query results. Find booking imports `PAGINATION_CONFIG.DEFAULT_PAGE_SIZE` for its page size. Tokens are reusable until
  expiry; reads never consume them, extend expiry, claim bookings or create sessions.
  `bookingRecoveryTokens/crons/cleanupExpiredBookingRecoveryTokensCron` is an
  internal mutation registered every minute in root `crons.ts`. Its expiry index
  reads/deletes batches of 100 and schedules continuation when full. Deleting a
  token invalidates its subscriptions; cached results may remain until cleanup
  runs, including scheduler delay. All booking recovery settings live under `BOOKINGS_CONFIG` in shared bookings `config.ts`.
  The details loading component lives under `find-booking/loading`;
  `FindBookingDetailsItem` shows property, dates, guest counts and actual status,
  using the existing `BookingStatusBadge`. Accommodation names are required in
  the returned guest-booking contract; missing accommodation records raise the
  existing `ACCOMMODATION_NOT_FOUND` error. Invalid links can clear the token to request
  another; network errors offer retry. The header stays static and visible,
  and the page is `noindex`/`no-referrer`.
  `FindBookingDetailsDialog` renders the already-loaded `Booking` in a read-only
  `NativeDialog`, with native `commandfor` trigger/close buttons and an accessible
  title owned by `FindBookingDetailsDialogHeader`. Its content shows stay dates,
  guest counts/name, email, phone and optional special requests; it adds no query,
  action, loading state or client-side authorization. Live invalidation removes
  the row and its dialog together. Date tabs remain pending.
  Unowned rows expose Add to my account. Owned recovery rows explain that the
  booking is already linked to an account instead of silently hiding the action.
  The claim page places Find a booking inside its empty state; active previews
  and errors show it in a toolbar above the content.
  `useClaimBooking` under bookings/hooks retains the
  selected booking ID and recovery token in tab-scoped session storage across
  the existing sign-in/sign-up flow; auth redirects contain only the clean
  `/guest/claim-booking` URL. Storage is untrusted input, not authorization.
  `fetchBookingToClaim` previews one booking. It shares fresh token, normalized
  email, Better Auth session, verified account-email and ownership checks with
  `claimBooking`. Only explicit confirmation changes ownership; foreign owners
  are rejected. The confirmation uses a Button and the hook's `useMutation`,
  with reactive pending state, duplicate-click protection and safe error toasts.
  Same-owner retries are idempotent. Ownership and the
  `bookingOwnerAggregate` insertion commit together. Claiming preserves the
  booking status and completion metadata and keeps the recovery link reusable.
  Recovery views use the default `Section` width and padding to align with the
  site header's left/right content edges, and share a static page header.
  The form's green live acknowledgement includes inbox/spam guidance;
  its field description explains which booking email to enter.
  `FindBookingDetailsListHeader` owns the results heading through the `DataList`
  header snippet. Booking rows use existing `Card`, `BookingStatusBadge` and
  `Plural` components with responsive date/guest columns. Loading matches the
  row layout. A clear-token button returns to the form in every results state;
  `useSearchParams` notifies readers across components after shallow writes.
- `favorites`: `ownerId` + `accommodationId`; indexes `by_owner_id` and
  `by_owner_id_accommodation_id`. `updateFavoriteStatus` inserts or deletes for
  published listings; the favorites list resolves each row to its accommodation
  and drops unpublished or deleted ones.
- `feedbacks`: optional signed-in snapshot (`userId`/`userName`/`userEmail`),
  `type` (`bug`/`question`), `category` (booking/payment/account/accommodation/
  other), title, message, optional guest `email`, `status`
  (`unresolved`/`resolved`), optional `resolvedAt`, and `searchText` (lowercased
  title + message). Indexes `by_type`, `by_category`, `by_type_category`; search
  index `search_feedback` with type/category filter fields.
- `newsletters`: one row per normalized (trimmed, lowercased) email with
  `status` (`subscribed`/`unsubscribed`), `subscribedAt`, and optional
  `unsubscribedAt`. Index `by_email` (upsert key) and search index
  `search_email`; writes go through the internal `upsertNewsletterSubscriber`.
- `storageUploads`: owner, object key, optional private bucket/original key,
  expected size/content type, and `pending`/`processing`/`uploaded`/`deleting`
  status. Originals upload directly to private R2 (20 MiB each, 50 MiB combined).
  A Node action validates and optimizes the entire batch before writing final
  WebPs. Successful form mutations claim only completed final uploads. Originals,
  failed saves, partial writes and abandoned submissions are cleaned up through
  durable records and a five-minute cron. Deletion records survive failed deletes
  and remain for a one-hour grace period to catch late writes. The private bucket
  needs an `originals/` lifecycle rule deleting objects after one day.
  All temporary credentials use the four `STORAGE_TEMP_*` variables.
  See [ImageUploads.md](./ImageUploads.md) and
  [StorageProductionTODO.md](./production/StorageProductionTODO.md).

- Counts come from `@convex-dev/aggregate` (`accommodationOwnerAggregate` keyed
  by owner + type, `bookingOwnerAggregate` by owner, `feedbackAggregate`,
  `newsletterAggregate`, `userTotalAggregate`), never from table scans.
- Better Auth owns its component tables (`user`, `session`, `account`,
  verification, rate-limit/JWKS) under `betterAuth/component`; admin user
  queries proxy through the component.
  The component's `fetchUser` normalizes IDs before reading its `user` table;
  malformed or missing owners, including `seed-owner`, return null. Public
  listings with those owners fail the payout-readiness check without crashing.
  The internal `betterAuth/component/migrations/removeUserPaypalFields.ts`
  migration removes only `paypalEnvironment`, `paypalMerchantId`,
  `paypalTrackingId`, and `paypalWebhookAt`, preserving `payoutsEnabled` and
  all other user fields. It runs in batches of 100 through
  `bunx convex run --deployment dev --component betterAuth migrations/removeUserPaypalFields:removeUserPaypalFields "{cursor:null}"`;
  pass each returned `nextCursor` until it is null. Development was migrated on
  2026-10-13 and the strict schema restored. For another deployment with legacy
  fields, temporarily allow these four optional nullable fields in the component
  schema, run the migration, then remove the temporary validators again.

## App-facing functions

Current app-facing functions are:

- `api.auth.getCurrentUser` supplies the root layout's session/user summary;
- public accommodations: `api.tables.accommodations.queries.fetchAccommodationsSearch`
  (bounded map/list page with `listPageArgs`, optional `bounds`, `location`, and
  guest/room minimums and optional `stayFilters`; returns `favoriteIds` for the signed-in caller) and
  `fetchPublicAccommodation` (published detail without `ownerId`/`imageKeys`);
- owner accommodations: `fetchMyAccommodations` (owner page + filters and an
  aggregate total when no search), `fetchMyAccommodation` (header summary),
  `fetchMyAccommodationListing` (full owner listing), `createAccommodation`
  (authenticated upload mutation), and `updateAccommodation` (owner-scoped upload mutation with merged section validation);
- calendar: owner-scoped `blockDates`, `unblockDates`, `setDatePrices`,
  `resetDatePrices` and
  `fetchMyAccommodationCalendar`; public `fetchPublicAccommodation` includes
  `availability` (published listings only, date ranges without guest details);
- bookings: public `createBooking`, `fetchBookingConfirmation` (the booking id
  acts as the guest capability token), authenticated `fetchMyBookings`, and the
  host-scoped `fetchHostBookings` (indexed page, search, status filter; pending
  oldest first, all other statuses newest first),
  `fetchHasPendingHostBookings` (boolean existence check using `by_host_id_status`
  and `.take(1)`, no aggregate), and `updateBookingStatus` (transition-guarded
  lifecycle actions);
- host analytics: authenticated `fetchHostDashboard` and `fetchHostRevenueSeries`
  accept only bounded date ranges and derive host scope from identity. They use
  aggregate counts/sums, never booking-history scans.
- favorites: `fetchFavorites` and `updateFavoriteStatus`;
- feedback: public `createFeedback`, admin `fetchFeedbacksAdmin` and
  `updateFeedbackStatus`;
- newsletters: admin `fetchNewslettersAdmin` and the public
  `subscribeToNewsletter` action (which writes through the internal
  `upsertNewsletterSubscriber`);
- booking recovery: `fetchBooking` (bounded token-scoped read-only page or
  authenticated owner page), authenticated `fetchBookingToClaim` and
  `claimBooking`, and public `requestBookingRecoveryLink` (validated email;
  generic acknowledgement with silent global/destination limits and queued
  internal delivery; never returns a token, booking existence or delivery status);
- admin users: `fetchUsersAdmin`, `fetchUserProfileAdmin`,
  `fetchUserSettingsAdmin`, `fetchUserSessionsAdmin`, `fetchUserLogsAdmin`, and
  `fetchUserBreadcrumbAdmin`; audit logs: `fetchAuditLogsAdmin`;
- storage: `api.storage.r2.generateUploadUrls` reserves private uploads;
  `api.storage.actions.processUploads` validates and optimizes the batch;
  `api.storage.r2.deleteObject` queues cancellation cleanup (used by `Form`);
- search: `api.search.queries.fetchSearchSuggestions` (bounded public demo
  suggestions, minimum two characters, maximum seven results).

## Domain rules

- Browser security follows the universal template: SvelteKit-managed CSP plus
  nosniff, strict-origin referrer policy, denied framing, disabled camera/mic/location,
  HTTPS-only production HSTS, and private caching for sensitive responses.
  `vite.config.ts` derives Convex HTTP/WebSocket origins from `PUBLIC_CONVEX_URL`
  at build time; rebuild when that deployment URL changes. CSP permits Turnstile
  scripts/frames, Google Maps scripts/requests/frames/fonts/blob workers, and R2
  direct uploads. HTTPS images, data URLs and blob previews support existing
  listing/profile photos and seeded Picsum redirects. Maps currently requires
  `unsafe-eval`; inline CSS remains necessary for Maps, transitions and UI libraries.
  Inline executable scripts use nonces; arbitrary inline handlers, objects, base
  tags and framing by other sites are blocked. Svelte's fixed `this.__e=event`
  image-event replay handler has an explicit hash allowance. Hosted checkout is a top-level navigation,
  so it requires no payment scripts, frames or form-action exception here.

- Host dashboard analytics count currently confirmed/completed bookings by their
  immutable creation time, including cash and online bookings. Booked value sums
  frozen `cancellationTerms.stayPricing.totalMinor`, before platform fees; it does
  not assert payment collection. `bookingHostAggregate` partitions entries by the
  original host and frozen currency. Creation, approval, cancellation, completion
  and seed cleanup maintain it transactionally through
  `syncHostBookingAggregate`; pending requests, declines and expirations never
  contribute. Archiving and accommodation deletion preserve historical analytics.
  Both endpoints validate at most 366 reporting calendar days in
  `COMPANY_DATA.TIMEZONE`; the chart batches daily aggregate sums. The existing
  one-shot parallel loader retains refresh, separate errors and stale-response
  protection. The host dashboard shows two stats cards: Booked value and Bookings,
  plus the gross booked-value chart. Platform fee tracking remains in the backend
  and admin earnings; hosts do not see pending or deducted fee cards. On 2026-10-19,
  the development migration processed and verified 395 bookings, including 391
  confirmed/completed rows, with zero mismatches or missing hosts. Its temporary
  backfill and verification functions were removed after completion.
  Booking/review seeding and cleanup also maintain `bookingOwnerAggregate`, so
  guest totals stay consistent when rebuilding development fixtures.

- Admin analytics require the existing admin query wrapper. `fetchAdminDashboard`
  and `fetchAdminRevenueSeries` count collected `accommodationFeePayments` and
  `bookingFeePayments`, partitioned by currency and dated by `paidAt`. Revenue
  sums both; Flat fee earnings and Bookings fee earnings show their respective
  net collections after confirmed refunds. Unverified online payment allocations are
  never admin earnings.
  Refunds adjust the original payment date; requesting a refund alone does not
  reduce income. Renewals count as separate receipts, even for the same listing.
  Billing overrides, active booking-fee/free listings and unpaid attempts do not
  imply collected revenue. Listing expiry/deletion does not erase receipts.
  `flatFeeRevenueAggregate` is maintained by checkout/refund application;
  `bookingAdminAggregate` counts all bookings by creation time and sums those
  currently cancelled, including withdrawn requests, for the cancellation rate.
  Creation, status changes, expiry, completion and seed cleanup maintain it in
  the same transaction. The one-shot shared loader fetches stats and chart in
  parallel for either scope, preserving refresh, stale guards and separate errors.
  Both scopes share range validation (at most 366 calendar days), reporting
  timezone, daily buckets and comparison periods. Dashboard reads use batched
  aggregates rather than history scans. The admin UI has five matching cards
  and loading placeholders. The development backfill on 2026-10-19 processed
  392 bookings and four unpaid fee attempts; its temporary functions were removed.
  A development-only simulation subsequently recorded one EUR 300 flat-fee
  receipt for each of the 101 listings on 2026-10-19, through the existing
  checkout application handler. All periods expire on 2027-01-19; the EUR 30,300
  total is test revenue. The one-time simulation functions were removed after
  verifying receipts, expiry dates and dashboard aggregates.

- Payment records and billing transitions are provider-neutral. Listing fees use
  one-time fixed periods with manual renewal. Guest booking payment methods,
  frozen prices, commission snapshots and cancellation terms remain separate.
  `accommodationFeePayments` retains frozen terms, owner/listing linkage, provider
  name, `providerCheckoutId`, `providerPaymentId`, payment/refund status and paid
  periods. Internal checkout/refund mutations accept normalized provider state;
  `src/convex/checkout` owns sandbox Checkout.com Hosted Payments Page creation,
  raw-body HMAC signature verification, event deduplication, reconciliation and
  idempotent refund requests. Live keys/API URLs are rejected. Hosted-page creation
  is claimed once per attempt; ambiguous failures wait for unattached-attempt expiry.
  `PAYMENTS_CONFIG` in shared payments owns attempt timing and creation budgets.
  Pure provider/webhook schemas live in `shared/features/checkout/schemas/checkoutSchemas.ts`;
  non-secret Checkout settings and redirect validation live in that feature's config/utils.
  Secret config, API requests, signature verification and refund reconciliation use
  separate files under `convex/checkout`; do not combine them with shared schemas.
  Plan changes, overrides and deletion invalidate attempts. Full refunds revoke
  only their own paid period, preserving newer access and publication intent.
  Host history and owner-only confirmation queries remain reactive and private.
  Pay now redirects to the sandbox hosted page. Payment status refresh and signed
  webhooks verify the hosted page and captured payment against the stored fee before
  granting access. A bounded minute cron retries pending verification/refunds and
  expires seven-day webhook deduplication records. Admin refund confirmation is
  connected for development-simulation receipts through the shared refund application.
  `calculatePaidPeriodEnd` preserves UTC calendar-month clamping. See
  `AccommodationBillingSystemDesign.md` and `TODO.md`.

- Host listing billing is separate from guest payment methods. The offer catalog
  lives in shared accommodations `config.ts`, and plan validation lives in
  `schemas/accommodationSchemas.ts`. Creation requires
  `billingPlanId` via `createAccommodationSchema`; the server snapshots the offer
  in `billingTerms` and sets `billingStatus`. Both plans start with
  `status: 'published'` as the host's choice; flat fees start pending payment and
  booking fees active. Public search, map, details, favorites and new bookings
  require published status, active billing, verified payout readiness and a future paid-period end for flat
  fees. Ordinary edits cannot change billing fields. Hosts can pause or resume
  while payment is due, without bypassing billing eligibility.
  The owner list exposes billing fields, public responses omit them.
  Settings contains a dedicated Accommodation fees card with an owner-scoped
  live query and the authenticated `changeAccommodationBillingPlan` mutation.
  Switching to unpaid flat fees hides the listing immediately; switching back
  restores billing eligibility, preserving the existing host-selected status.
  A paid flat-fee period rejects switching until `billingPeriodEndsAt`.
  This required deadline is nullable until payment; ordinary listing edits cannot
  set it. `migrateAccommodationPublicationStatus` restored host choices and
  removed the redundant publication field across 101 development accommodations. Live payments remain deferred. Config-controlled
  `payFlatFeeAccommodation` requires `ACCOMMODATION_PAYMENT_SIMULATION` and grants
  the stored interval in UTC calendar months without changing host status.
  The internal `expireFlatFeeAccommodation` schedules matching-period expiry and
  ignores stale jobs. The shared payment button creates a sandbox hosted checkout. Shared `hooks/useClock.svelte.ts` refreshes fee and review eligibility
  each minute and on tab visibility changes.
  All three billing fields are required. Seed rows use `booking_fee` with
  catalog terms and `active` billing. Default seeding resolves the `seed-owner`
  marker to a dedicated Better Auth test host with payout readiness; creating or
  enabling that fixture is restricted to the development deployment. It reuses
  the same account across reseeds and maintains the global user aggregate.
  `migrations/backfillAccommodationBilling`
  assigns the same defaults to existing seeded rows without changing visibility,
  timestamps or existing billing choices. Deploy temporary optional validators,
  finish the backfill, then deploy the required schema. The development backfill
  completed across all 101 accommodations on 2026-10-07. Listing-fee checkout uses
  Checkout.com sandbox; booking commission collection is not implemented. See
  [AccommodationBillingSystemDesign.md](./AccommodationBillingSystemDesign.md).

- Accommodation cancellation terms live in the required `cancellationPolicy`
  field. New host choices are Flexible (24 elapsed hours), Moderate (120 hours),
  or Firm (168 hours); the default is Flexible. Each gives a full refund through
  its inclusive cutoff and zero afterward. Previously recorded full-refund and
  custom schedules remain readable to preserve accepted booking terms. The dedicated
  Cancellation Policy creation step validates on Continue; Publish revalidates all
  seven sections and `createAccommodation` persists the chosen policy. Review
  reuses the policy preview and links back to the policy step. The
  owner listing editor has a Cancellation Policy section, validated by
  `accommodationCancellationPolicySchema`; `updateAccommodation` also validates
  the new preset server-side and preserves the stored policy when saving other
  sections. Hosts cannot create or save a custom schedule. Exact-equivalence
  backfills convert only identical outcomes; unmatched schedules require a reviewed
  mapping. The approved listing-only `backfillFullRefundListingsToFlexible` migrated
  all 101 development listings to Flexible for future bookings while preserving
  all 394 accepted booking snapshots. See `CancellationPolicySystemDesign.md`. Property `timeZone` is required in the database and validated
  as a named IANA timezone on creation and merged section updates through
  `saveAccommodationSchema`. All 101 existing development properties were
  backfilled from their stored locations in four single-timezone countries;
  the migration preserves valid selections and rejects unresolved countries.
  The Location map pin sets a read-only `AccommodationTimeZone` in creation and
  owner editing; Rules shows the same value. `src/features/timezone` owns browser
  coordinate lookup and reactive pending/retry/stale-response handling. It uses
  `lltz` with a lazy-loaded local boundary asset (~45 MiB uncompressed), shared
  across pin selections. `src/shared/features/timezone` owns generic schemas and
  date conversions. These folders have no accommodation or Convex dependencies.
  The accommodation hook only binds the generic lookup to form fields and messages.
  Public authenticated upload mutations validate the client-derived IANA zone;
  position updates require both coordinates and a timezone together. Other section
  edits preserve the stored zone. There is no server geographical relookup.
  Lookups fail closed and can be retried; overlapping zones require an exact pin.
  No Google Time Zone API/key is needed. Checkout and
  booking creation require a validated timezone. No browser/country timezone
  default is used for new properties.
  Required booking `cancellationTerms` snapshot the stored policy/version, timezone,
  check-in start/instant, checkout time/instant, nightly price and currency. New
  preset bookings also freeze `refundDeadlineAt`; later config/listing changes cannot
  shift it. `createBooking` requires the reviewed `expectedCancellationPolicy` and
  rejects a changed policy before writing the booking. Request dates use property
  local time, and check-in must still be in the future. DST gaps/folds reject
  rather than silently shifting check-in or checkout. Later status/claim/listing writes do
  not replace terms. All 392 development bookings were migrated before requiring
  these fields; existing snapshots were preserved, and pre-policy bookings were
  assigned full-refund terms with timing from their linked property. Reads have
  no missing-snapshot fallback. `checkBookingCancellationRefund` uses the frozen
  deadline for presets; previous multi-window receipts retain their old thresholds.
  `calculateBookingRefundAmount` rounds once in integer cents, including previous
  half-refund receipts. Accommodation details show the full static policy in relative hours/days,
  without date-query calculations, a date-selection prompt or live highlighting;
  the sidebar links to that section. Checkout shows only the live current refund
  period and refundable amount above submission and links to the full policy while retaining trip parameters.
  Confirmation, My bookings and recovery details show the booked terms.
  Guest periods merge equal outcomes; selected checkout dates and booked stays use
  property-local absolute deadlines with each instant's offset.
  An immediate percentage and expired labels prevent a passed full-refund period
  being advertised as available. Confirmation and booking details use frozen terms
  and their status; closed bookings show historical terms without a current offer.
  The reusable formatter is in `shared/features/timezone`; host rows remain intact.
  Payment notes explain that no payment was collected. Guest cancellation is implemented in chunk 5; host cancellation/support remains
  chunk 6 and payments stay separate. `cancelBooking` uses authenticated ownership,
  `canCancelBooking` and server time against the immutable check-in instant.
  Reasons are required, trimmed and capped at 500 characters. Pending requests
  withdraw without a policy outcome; confirmed cancellations record 0/50/100%.
  A stale reviewed status or percentage requires explicit review before submission.
  Status, actor, reason, timestamp, outcome and email scheduling commit atomically.
  Cancellation metadata is absent on active bookings; it is permanent history
  after cancellation. Existing host cancellations are not assigned fabricated reasons.
  Internal guest/host email delivery uses the official `@convex-dev/resend`
  component for batching, retries, rate limiting and enqueue idempotency.
  `sent` means provider acceptance; signed webhooks report delivery and bounces. Guest and host views show the reason
  and property-local cancellation time. Removed/hidden listings do not prevent
  guest cancellation. Anonymous bookings must be claimed before cancellation.
  `createBooking` directly queues guest/host request receipts
  in the same transaction as the new pending booking, using the shared
  component-backed `emails/sendEmail.ts`. Enqueue failures roll back booking creation;
  the component delivers queued receipts asynchronously.
  Host `updateBookingStatus` confirmation queues a guest-only confirmation email and
  commits its enqueue atomically with the pending-to-confirmed transition.
  It uses the booking contact email and frozen property-local stay times, with safe
  public status/recovery links for anonymous guests. Enqueue failures leave the
  request pending; duplicate or unauthorized transitions cannot enqueue notices.
  Existing confirmed bookings are not emailed retroactively.
  Instant booking instead queues confirmation notices for the booking contact
  and the actual property host in the creation transaction. It sends no pending-request
  receipts or additional generic confirmation. Each distinct email address receives
  one Instant Booking notice; if guest and host share an address (ignoring case and
  surrounding whitespace), only the host notice is queued. Guest subjects explicitly
  identify Instant Booking. Host notices include contact/special-request details and a host
  bookings link; guest notices explain immediate confirmation and include safe
  status/recovery links. Both use frozen stay times and Resend idempotency keys.
  Failure to enqueue either notice rolls back the booking, emails and aggregate.
  Pending requests expire after 24 elapsed hours from submission, or at frozen
  scheduled check-in if sooner. `BOOKINGS_CONFIG` owns the response window,
  five-minute cron interval and 25-request batch size. The internal
  `tables/bookings/crons/expireBookingRequestsCron.ts` initializes missing legacy
  deadlines from `_creationTime` and frozen `checkInAt`, then changes due requests
  to terminal `expired` and queues a guest-only email in the same transaction.
  Full batches schedule another bounded invocation; no growing-table scan is used.
  Existing overdue pending requests also expire and receive a notice. Confirmed
  and terminal history is untouched, and owned booking aggregate totals do not
  change. `expiredAt` is processing time; `requestExpiresAt` is the exact deadline.
  Host pending actions and guest withdrawals reject at the deadline even before
  cron processing, using localized `BOOKING_REQUEST_EXPIRED`. Expired requests
  cannot be reopened; guests may submit a new request subject to current availability.
  Email enqueue failures roll back the batch for the next cron to retry; the
  Resend component handles subsequent delivery retries and idempotency. Request
  receipts explain the window; host filters, guest history, recovery badges and
  public confirmation views show "Request expired" separately from cancellation.
  Request, confirmation and expiration email IDs are not stored on bookings;
  the Resend component owns their email records and delivery state.
  Existing cancellation notices retain `cancellation.emailIds` per recipient.
  No application retry schedule, attempt
  counter, delivery-state mutation or notification query is needed.
  Stable booking/event/recipient idempotency keys prevent duplicate enqueues.
  `migrations/removeBookingEmailIds` removes the four retired top-level reference
  fields in bounded, repeatable batches, without emailing historical bookings or
  changing booking/cancellation history. For an existing deployment, first retain
  those fields as optional while deploying the new writers and migration; run the
  migration to completion, then remove the fields from the schema. Development
  cleanup completed across 393 bookings before schema tightening.
  The guest receipt says a request still needs host acceptance; the host notice
  offers a review link. Historical bookings are never emailed retroactively.
  Receipts preserve the creation-time property name and frozen property-local
  times; the resolved recipient address is preserved across retries. Guest links
  use the public non-identifying confirmation page, with recovery instructions
  for further access; host links require host authentication. Receipt delivery
  remains independent of later booking status changes and cancellation delivery.
  Account deletion (self-service, verification callback, and admin removal) is
  blocked for pending/confirmed bookings associated by host ID, guest owner ID,
  or normalized booking email, including anonymous requests and overdue unresolved
  stays. Listings owned by the account must also be removed first. The Better Auth
  request hook and `beforeDelete` share an internal preflight query; the user
  `onDelete` trigger repeats the same indexed checks inside the deletion transaction
  before aggregate/storage cleanup, so a rejection rolls back user deletion.
  Cancelled, declined, expired and completed history remains intact. Expired requests
  no longer block account deletion; pending requests do until the cron processes them.
  Deletion errors are
  localized through `runAuthAction`; raw component adapter calls are internal and
  must use the deletion trigger instead of bypassing these domain rules.

- Operation schemas are named after the function (`saveAccommodationSchema`,
  `createBookingSchema`, `createFeedbackSchema`, `subscribeToNewsletterSchema`);
  reusable data schemas keep descriptive names.
- `ADMIN_USERS_FILTER_DEFS` (role/status/verification), `FEEDBACK_FILTER_DEFS`
  (type/category), and `ACCOMMODATION_FILTER_DEFS` (type) feed `useFilters`; the
  server re-reads symbolic values through `readAccommodationFilters` /
  `readFeedbackFilters` and ignores unknown keys.
- `$effect` remains deliberately only in `useCachedConvexQuery.svelte.ts` and
  `useConvexPagination.svelte.ts` for external cache synchronization without a
  `useQuery` success callback; `useSearchAccommodations` deliberately uses an
  attachment instead. UI primitives own their internal effects.
- Forms collect a decimal `nightlyPrice` and Convex stores
  `pricePerNightMinor` as integer minor units. Check-in/out times use `HH:mm`
  30-minute slots, and photos require at least five keys.
- Monthly listings store `monthlyRental` with the integer monthly rate,
  White Card availability, and the contract requirement. Its absence means a
  nightly listing. Hosts select the rate unit at creation and edit the rate and
  terms for that unit. Search filters and sorts prices within the selected unit.
  A monthly booking requires at least one whole calendar month. Checkout dates
  use anniversaries of the original arrival date, clamped to the target month's
  last day. The booking freezes the reviewed monthly terms and total. Nightly
  and loyalty discounts apply to nightly listings.
- `/api/geocode` requires authentication and the add flow only stores
  coordinates after it succeeds; editing the address clears stale coordinates.
  It also returns the English city name guest search resolves to ("Belgrade",
  not street-level "Beograd"), which replaces the host's city in the add and
  edit forms (`geocodeAccommodationAddress`). Editing a saved address clears
  and re-locates its pin.
  `address.streetNumber` is optional text, and country controls store the
  country name.
- A viewport `bounds` replaces the destination scope so panning across cities
  works; `south <= north` is validated and longitude wrap is handled in-query.
  Guest/bedroom minimums, scalar stay filters, and longitude filters run as in-query `filter`s
  because one query may call `.paginate()` once; map reads cap
  `maximumRowsRead`. Amenity inclusion uses the installed `convex-helpers/server/filter` on each bounded indexed page, preserving the cursor even for empty matches; the client continues pagination until the visible list batch is full or the map cursor is exhausted.
  Billing expiry is checked in that result filter, keeping `Date.now()` out of
  the database query so continuation cursors remain valid between requests.
- `total` is attached only when no search/filters are active: owner
  accommodations (`accommodationOwnerAggregate`, plus the type-filtered
  aggregate total when only `type` is active), my-bookings
  (`bookingOwnerAggregate`), feedback (`feedbackAggregate`), and newsletters
  (`newsletterAggregate`); all other search/filtered totals are omitted.
- `subscribeToNewsletter` always resolves after a fixed minimum delay and its
  global rate limit is silent, so the response never reveals whether an email
  exists.
- `GUESTS_CONFIG.STORAGE_KEY` holds an untrusted browser guest id; `useGuestLocal`
  never overwrites it on sign-in and it never authorizes a booking.
- Owner-scoped data derives `ownerId` from the Better Auth identity
  (`getOwnerId`); the client never sends an owner id.
- Amenity keys, icons, categories, and the eight popular shortcuts live in
  `src/shared/features/accommodations/data/accommodationsData.ts` (kept
  translation-free because `saveAccommodationSchema` is bundled by Convex);
  `utils/getAmenities.ts` resolves their labels. The browser map reads
  `PUBLIC_GOOGLE_MAPS_API_KEY`/`PUBLIC_GOOGLE_MAPS_MAP_ID`; the geocode proxy
  reads `GOOGLE_GEOCODING_API_KEY` privately.

- Accommodation payment support is a scalar `supportedPaymentMethods`:
  `cash`, `online`, or `both`, required on every listing.
  Shared payment schemas live in `src/shared/features/payments`, while host
  field definitions and the guest choice UI live in `src/features/payments`.
  New bookings store the selected `paymentMethod` (`cash` or `online`),
  validated against the stored accommodation and required on every booking.
  `migrations/backfillPaymentMethods` filled missing legacy values with cash
  (a migration default, not evidence of historical payment) before tightening
  both fields. It preserves existing choices. Development migration processed
  101 listings and 394 bookings. Listing edits do not change booked methods.
  Selecting online does not collect payment.

- Accommodation discounts use required integer fields: original nightly cents in
  `pricePerNightMinor`, basis points in `discountBps` (1500 = 15%), and
  server-calculated `effectivePricePerNightMinor`. Host forms collect
  `discountPercent` from 0 to 99.99 with two decimals. Shared
  `calculateAccommodationPricing` rounds half up once per night; the result
  must remain at least one cent. Create/update validators exclude stored pricing
  fields, and mutations recompute all three together.
  Price indexes, filters, and map pins use the effective starting rate; checkout totals
  sum discounted rates for the actual nights.
  The feature `AccommodationPrice` composes the existing Price primitive to
  show the original crossed out, effective rate, and percentage discount.
  Guest accommodation cards expose `loyaltyEligible`, show the participation
  star badge and reuse `useLoyaltyQuote` for personalized nightly prices. Earned
  loyalty discounts use a green, explicitly labeled percentage; property offers
  use a neutral label. Equal discounts are attributed to loyalty without stacking.
  Search filters, ordering and map pins still use the public property rate.
- Booking requests require `expectedPricePerNightMinor`; stale rates fail with
  `BOOKING_PRICE_CHANGED`. Frozen `cancellationTerms` stores the effective
  `pricePerNightMinor`, original `basePricePerNightMinor`, and `discountBps`.
  Listing edits cannot change booking prices or refund calculations.
  `migrations/backfillAccommodationDiscounts` backfilled 101 listings and
  394 booking snapshots before these fields became required, preserving frozen
  historical rates with zero discount. This does not collect payment.

- Weekend pricing uses required nullable `weekendPricePerNightMinor`: null disables it;
  otherwise it is a fixed Friday/Saturday nightly rate, at least the regular rate.
  Host forms accept euros with two decimals. Discounts apply to both rates, rounded
  separately per night in integer cents. Shared `calculateStayPricing` counts local
  ISO calendar dates (checkout excluded), using complete weeks plus remaining nights.
  Calendar prices use `getNightlyPricing`.
- Date prices live in `accommodationDatePrices` (one row per property-local ISO
  night, `pricePerNightMinor` base rate, `by_accommodation_id_date` index; absence
  means the listing rates apply). A date price replaces both the regular and the
  weekend rate for that night; property and loyalty discounts still apply per night.
  `NightlyPricing.customPrices` (ISO date → base minor units) carries them into
  `getNightlyPricing`/`calculateStayPricing`, which price night by night and count
  `customNights`, `customBaseTotalMinor` and `customTotalMinor` separately from
  regular/weekend nights. Monthly listings ignore and reject date prices.
  `setDatePrices`/`resetDatePrices` reuse `getOwnedCalendarRange` (owner, live
  listing, 1–30 inclusive dates from property-local today), validate integer
  cents up to `MAX_NIGHTLY_PRICE_MINOR` that stay at least one cent after the
  property discount (`INVALID_DATE_PRICE`), and upsert or delete atomically.
  `fetchMyAccommodationCalendar` returns them in `pricing.customPrices` and
  `fetchPublicAccommodation` as top-level `customPrices`, both from today with the
  bounded no-truncation read. `createBooking` reads only the stay's nights and
  freezes the custom counts in `stayPricing`; those fields are optional on older
  bookings (`StayPricing` type). Date price edits never change existing bookings.
  The host Selected dates panel sets or resets the price for the selected range;
  custom-priced days are marked on the calendar and receipts show a
  Special-price nights line.
  Search/index filters retain the discounted starting rate and prices are labelled From.
  `createBooking` requires the reviewed `expectedTotalMinor` and rejects stale totals.
  Required `cancellationTerms.stayPricing` freezes regular/weekend night counts,
  weekend original/final rates and the total; the existing nightly field stays the
  regular final rate. Receipts use that snapshot, never current listing rates.
  `backfillWeekendPricing` disables overrides on existing listings and backfills
  historical totals from frozen booking rates before making the fields required.
  Development backfill processed 101 listings and 394 bookings.

## Booking platform commission

- The accommodation catalog uses 1000 basis points (10%) for booking fees.
  Commission rates are required numeric values, with explicit admin overrides.
- `calculateBookingPlatformFee` freezes `platformFeeTerms` at booking creation:
  model, commission basis points, final discounted stay base, fee amount and
  currency. Rounding is half up once per booking with integer arithmetic.
  Eligible flat-fee and free periods exempt that booking. Temporary free expiry
  is checked against server time rather than relying on scheduled processing.
- The required snapshot is immutable during booking lifecycle and plan changes.
  Historical bookings use null for unknown fee terms, never inferred zero fees.
  `backfillBookingPlatformFees` initializes only missing snapshots and null
  accommodation commission rates; explicit rates and snapshots are preserved.
- Snapshotting alone does not collect fees, surcharge guests, or create host debt.
  Online payments allocate the frozen commission to the platform and the remainder
  to the host automatically. At the standard rate this is 10% / 90%; explicit
  rate overrides still use the booking's frozen terms. No invoice from the host
  is part of this automatic split.
- `syncBookingFeePayment`, shared by booking aggregate lifecycle writes, records
  expected positive online allocations for confirmed/completed bookings. Cash,
  exemptions and unknown terms create none. Cancellation clears unverified pending contributions while preserving
  allocation records; verified payment history remains for confirmed refunds. Completing
  a stay never proves collection, and capture may be recorded before completion.
- Internal `applyBookingFeePayment` accepts a booking ID and trusted provider
  evidence of the captured gross amount, platform share and host share. It checks
  all three against frozen terms and currency, stores the original allocation,
  rejects cash and reused payment IDs, and applies cumulative commission refunds
  monotonically. It can create a verified receipt without a preceding allocation.
  No public client can mark a booking paid or assert an allocation. Bank settlement
  and guest-payment refund submission remain provider integration work.
  `grossAmountMinor`, `hostAmountMinor` and `pendingOnlineSplit` are required on
  every fee row. The 2026-10-19 development backfill populated all 391 legacy rows
  from frozen booking terms before schema tightening, preserving payment status
  and keeping legacy cash rows out of pending online totals. Temporary migration
  code was removed after verification.
- `bookingFeePendingAggregate` tracks explicitly marked online allocations in its
  own component. The old `bookingFeeDueAggregate` component is retained as legacy
  test history and is never queried by the dashboard. `bookingFeePaidAggregate` and
  `bookingFeeRevenueAggregate` track verified platform shares after commission
  refunds by original capture date. All updates remain transactional.
- The 2026-10-19 development split retains 50 booking-fee and 51 flat-fee listings,
  including Test 1 on flat fee. Earlier mistaken backfills created 391 unpaid cash
  commission rows totalling EUR 19,444.50. The correction initially retained those
  rows and excluded them from pending online allocations. Original frozen prices
  and commission snapshots remain intact.
  For visual testing, the user explicitly requested deletion of prior simulated
  flat-fee history belonging to the 50 booking-fee listings. A development-only
  migration removed those 50 receipts and their revenue entries transactionally,
  including one already refunded receipt. The 51 flat-fee listings retain EUR 15,300
  in simulated earnings. With the user's explicit approval, a second development-only
  migration converted 202 completed seed bookings on booking-fee listings from cash
  to online and recorded successful splits through `applyBookingFeePayment`.
  Existing fee rows were updated in place and their obsolete legacy aggregate
  entries removed. Simulated gross EUR 94,273 splits into platform EUR 9,427.30
  and host EUR 84,845.70; total admin revenue is EUR 24,727.30. The remaining 189
  unverified cash rows stay excluded from earnings. Listing states, frozen terms,
  all 392 bookings and the one cancellation were preserved. Temporary migrations
  and their tests were removed after verification; no real money moved.
- Hosts cannot switch a paid flat-fee plan before its stored three-calendar-month
  deadline. Switching is allowed exactly at expiry, independently of scheduler
  timing. Admin overrides are explicit exceptions and do not imply a refund.
- Cash collection policy remains separate; this flow never invents an automatic
  platform share for cash received directly by a host. Actual provider split
  collection, payout and refund submission are not connected yet.

## Host payout setup

- `/settings` is the shared account page: profile, security, account deletion, and
  an additional URL-backed `payouts` tab. The sidebar user menu links to it; listing
  setup actions link directly to `/settings?tab=payouts`.
- Better Auth `user.payoutsEnabled` is the single server-owned, provider-neutral
  readiness value for all accommodations owned by that user. It defaults to false,
  accepts no client input, and missing legacy values require setup. Listing records
  do not store payout state. Readiness is required only while
  `PAYMENTS_CONFIG.onlinePaymentsEnabled` is true; in cash-only mode guests pay
  hosts directly, so `isAccommodationVisible`, `isAccommodationPublic`, search and
  the owner "payout setup required" states skip it, and `/settings` hides the
  Payouts tab. Its `+page.ts` redirects any unavailable `?tab=` value to
  `/settings` (Profile); keep its tab list in sync with `+page.svelte`.
- `getHostPayoutsEnabled` reads the owner's Better Auth user. `isAccommodationPublic`
  combines that value with the shared publication/billing check for public details,
  featured listings, favorites, reviews and new bookings. Search and map queries use
  the same account value through an async filter over bounded indexed pages, caching
  one user lookup per owner per query. Pagination cursors and read limits are preserved.
- Owner interfaces use `api.auth.getCurrentUser`'s normalized account readiness. Admin
  accommodation rows receive a computed visibility boolean. Updating one verified user
  account applies to all existing and future listings, with no per-listing synchronization.
  Existing bookings, billing entitlements and publication choices are preserved.
- Unpaid flat-fee cards retain Pay now; paid flat-fee and booking-fee cards offer Set up
  payouts until ready. Owner cards display Payout setup required after billing is eligible.
- The payouts tab currently explains that setup is unavailable. Its setup button only logs
  the requested operation and does not change readiness. A future provider integration
  must verify the recipient server-side before setting `user.payoutsEnabled`.
- Flat-fee checkout and payment-status refresh use the Checkout.com sandbox adapter.
  Payment activates the billing period only after full capture is verified server-side;
  it does not enable host payouts or bypass the public-listing readiness requirement.
  Shared frozen payment terms, owner-scoped history and confirmation queries remain
  available for provider-neutral use.
