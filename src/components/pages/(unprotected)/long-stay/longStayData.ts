// The client needs this one page in languages the rest of the site does not ship,
// so its copy lives here instead of the global Paraglide (sr/en) catalogs.
export const LONG_STAY_LANGUAGES = ['sr', 'en', 'ru', 'tr', 'zh'] as const;
export type LongStayLanguage = (typeof LONG_STAY_LANGUAGES)[number];

export const LONG_STAY_LANGUAGE_LABELS: Record<LongStayLanguage, string> = {
	sr: 'Srpski',
	en: 'English',
	ru: 'Русский',
	tr: 'Türkçe',
	zh: '中文'
};

export type LongStayUnitKey = 'studio' | 'oneBedroom' | 'twoBedroom' | 'premium';

export type LongStayUnit = {
	key: LongStayUnitKey;
	/** Monthly price in whole euros. */
	price: number;
	/** Optimized image base paths; the first one is the cover. */
	images: readonly string[];
};

function images(folder: string, names: string[]): string[] {
	return names.map((name) => `/midterm-longterm/opt/${folder}/${name}`);
}

export const LONG_STAY_UNITS: readonly LongStayUnit[] = [
	{
		key: 'studio',
		price: 1490,
		images: images('studio', ['studio', 'studio2', 'studio3', 'studio4', 'studio5', 'studio6'])
	},
	{
		key: 'oneBedroom',
		price: 1990,
		images: images(
			'onebedroom',
			[1, 2, 3, 4, 5].map((n) => `onebedroom${n}`)
		)
	},
	{
		key: 'twoBedroom',
		price: 2690,
		images: images(
			'twobedroom',
			[1, 2, 3, 4, 5, 6, 7, 8].map((n) => `twobedroom${n}`)
		)
	},
	{
		key: 'premium',
		price: 2990,
		images: images('premium', ['premium_main', ...[1, 2, 3, 4, 5, 6].map((n) => `premium${n}`)])
	}
];

/** Every optimized image has these two widths; larger ones depend on the source size. */
export const imageSrc = (base: string) => `${base}-960w.webp`;
export const imageSrcset = (base: string) => `${base}-640w.webp 640w, ${base}-960w.webp 960w`;

export function formatMonthlyPrice(price: number, language: LongStayLanguage): string {
	return new Intl.NumberFormat(language === 'sr' ? 'sr-Latn' : language, {
		style: 'currency',
		currency: 'EUR',
		maximumFractionDigits: 0
	}).format(price);
}

type Perk = { title: string; text: string };

export type LongStayCopy = {
	metaTitle: string;
	metaDescription: string;
	language: string;
	hero: {
		eyebrow: string;
		title: string;
		description: string;
		viewApartments: string;
		contact: string;
	};
	perks: [Perk, Perk, Perk];
	apartments: {
		title: string;
		description: string;
		from: string;
		perMonth: string;
		viewPhotos: string;
		close: string;
		ask: string;
		askMessage: (unit: string) => string;
	};
	units: Record<LongStayUnitKey, string>;
	premiumExtras: string;
	included: {
		title: string;
		description: string;
		items: [string, string, string];
		premiumNote: string;
	};
	cta: { title: string; description: string; button: string };
};

export const LONG_STAY_COPY: Record<LongStayLanguage, LongStayCopy> = {
	sr: {
		metaTitle: 'Srednjoročni i dugoročni najam stanova u Beogradu',
		metaDescription:
			'Opremljeni stanovi u Beogradu za boravak od 1 do 12 meseci. Bez depozita, bela karta obezbeđena, svi računi, Wi-Fi i garažno mesto uključeni u cenu.',
		language: 'Jezik',
		hero: {
			eyebrow: 'Srednjoročni i dugoročni najam',
			title: 'Vaš dom u Beogradu, od 1 do 12 meseci',
			description:
				'Potpuno opremljeni stanovi sa fleksibilnim trajanjem boravka. Jedna mesečna cena, bez depozita i bez skrivenih troškova.',
			viewApartments: 'Pogledajte stanove',
			contact: 'Pišite nam na WhatsApp'
		},
		perks: [
			{ title: 'Bez depozita', text: 'Uselite se bez plaćanja depozita unapred.' },
			{ title: 'Bela karta obezbeđena', text: 'Brinemo o vašoj prijavi boravka.' },
			{ title: 'Od 1 do 12 meseci', text: 'Fleksibilan boravak, prilagođen vašim planovima.' }
		],
		apartments: {
			title: 'Izaberite svoj stan',
			description: 'Četiri tipa stanova, ista pravila: sve je uključeno u mesečnu cenu.',
			from: 'od',
			perMonth: '/ mesečno',
			viewPhotos: 'Pogledajte fotografije',
			close: 'Zatvori',
			ask: 'Proverite dostupnost',
			askMessage: (unit) => `Zdravo, zanima me ${unit} za duži boravak.`
		},
		units: {
			studio: 'Studio',
			oneBedroom: 'Jednosoban stan',
			twoBedroom: 'Dvosoban stan',
			premium: 'Premium sa spa centrom, bazenom i teretanom'
		},
		premiumExtras: 'Bazen, spa i teretana uključeni',
		included: {
			title: 'Bez dodatnih troškova',
			description: 'Sve je uključeno u ovu cenu.',
			items: ['Svi računi', 'Brzi Wi-Fi internet', 'Privatno parking mesto u garaži zgrade'],
			premiumNote: 'Za Premium stan u cenu su uključeni i bazen, spa centar i teretana.'
		},
		cta: {
			title: 'Spremni da se uselite?',
			description: 'Javite nam željeni tip stana i datum useljenja, a mi ćemo vam brzo odgovoriti.',
			button: 'Kontaktirajte nas na WhatsApp'
		}
	},
	en: {
		metaTitle: 'Mid-term and long-term apartment rentals in Belgrade',
		metaDescription:
			'Furnished apartments in Belgrade for stays of 1 to 12 months. No deposit, white card provided, all bills, Wi-Fi and garage parking included in the price.',
		language: 'Language',
		hero: {
			eyebrow: 'Mid-term & long-term stays',
			title: 'Your home in Belgrade, from 1 to 12 months',
			description:
				'Fully furnished apartments with flexible stay lengths. One monthly price, no deposit and no hidden costs.',
			viewApartments: 'View apartments',
			contact: 'Message us on WhatsApp'
		},
		perks: [
			{ title: 'No deposit needed', text: 'Move in without paying a deposit upfront.' },
			{ title: 'White card provided', text: 'We take care of your residence registration.' },
			{ title: '1 to 12 months', text: 'A flexible stay that fits your plans.' }
		],
		apartments: {
			title: 'Choose your apartment',
			description: 'Four apartment types, one rule: everything is included in the monthly price.',
			from: 'from',
			perMonth: '/ month',
			viewPhotos: 'View photos',
			close: 'Close',
			ask: 'Check availability',
			askMessage: (unit) => `Hi, I'm interested in the ${unit} for a longer stay.`
		},
		units: {
			studio: 'Studio',
			oneBedroom: 'One-bedroom apartment',
			twoBedroom: 'Two-bedroom apartment',
			premium: 'Premium with spa, pool and gym'
		},
		premiumExtras: 'Pool, spa and gym included',
		included: {
			title: 'No extra costs',
			description: 'Everything is included in this price.',
			items: ['All bills', 'High-speed Wi-Fi', "Private parking spot in the building's garage"],
			premiumNote: 'The Premium apartment also includes the pool, spa and gym.'
		},
		cta: {
			title: 'Ready to move in?',
			description:
				"Tell us the apartment type and your move-in date, and we'll get back to you quickly.",
			button: 'Contact us on WhatsApp'
		}
	},
	ru: {
		metaTitle: 'Среднесрочная и долгосрочная аренда квартир в Белграде',
		metaDescription:
			'Меблированные квартиры в Белграде на срок от 1 до 12 месяцев. Без депозита, оформляем белый картон, все счета, Wi-Fi и место в гараже включены в цену.',
		language: 'Язык',
		hero: {
			eyebrow: 'Среднесрочная и долгосрочная аренда',
			title: 'Ваш дом в Белграде — от 1 до 12 месяцев',
			description:
				'Полностью меблированные квартиры с гибким сроком проживания. Одна цена в месяц, без депозита и скрытых платежей.',
			viewApartments: 'Смотреть квартиры',
			contact: 'Написать в WhatsApp'
		},
		perks: [
			{ title: 'Без депозита', text: 'Заселяйтесь без предоплаты депозита.' },
			{ title: 'Белый картон', text: 'Мы оформим вашу регистрацию по месту пребывания.' },
			{ title: 'От 1 до 12 месяцев', text: 'Гибкий срок проживания под ваши планы.' }
		],
		apartments: {
			title: 'Выберите квартиру',
			description: 'Четыре типа квартир, одно правило: всё включено в ежемесячную цену.',
			from: 'от',
			perMonth: '/ месяц',
			viewPhotos: 'Смотреть фото',
			close: 'Закрыть',
			ask: 'Узнать о наличии',
			askMessage: (unit) => `Здравствуйте, меня интересует «${unit}» на длительный срок.`
		},
		units: {
			studio: 'Студия',
			oneBedroom: 'Квартира с одной спальней',
			twoBedroom: 'Квартира с двумя спальнями',
			premium: 'Премиум со спа, бассейном и спортзалом'
		},
		premiumExtras: 'Бассейн, спа и спортзал включены',
		included: {
			title: 'Никаких дополнительных расходов',
			description: 'Всё уже включено в эту цену.',
			items: [
				'Все коммунальные счета',
				'Высокоскоростной Wi-Fi',
				'Личное парковочное место в гараже дома'
			],
			premiumNote: 'В квартиру Премиум также включены бассейн, спа и спортзал.'
		},
		cta: {
			title: 'Готовы заселиться?',
			description: 'Сообщите нам тип квартиры и дату заезда — мы быстро ответим.',
			button: 'Написать нам в WhatsApp'
		}
	},
	tr: {
		metaTitle: "Belgrad'da orta ve uzun dönem kiralık daireler",
		metaDescription:
			"Belgrad'da 1 ila 12 aylık konaklamalar için eşyalı daireler. Depozito yok, beyaz kart sağlanır; tüm faturalar, Wi-Fi ve garaj otoparkı fiyata dahildir.",
		language: 'Dil',
		hero: {
			eyebrow: 'Orta ve uzun dönem konaklama',
			title: "Belgrad'daki eviniz, 1 ila 12 ay",
			description:
				'Esnek konaklama süreli, tamamen eşyalı daireler. Tek bir aylık fiyat, depozito ve gizli masraf yok.',
			viewApartments: 'Daireleri görün',
			contact: "WhatsApp'tan yazın"
		},
		perks: [
			{ title: 'Depozito gerekmez', text: 'Peşin depozito ödemeden taşının.' },
			{ title: 'Beyaz kart sağlanır', text: 'İkamet kaydınızla biz ilgileniyoruz.' },
			{ title: '1 ila 12 ay', text: 'Planlarınıza uyan esnek konaklama.' }
		],
		apartments: {
			title: 'Dairenizi seçin',
			description: 'Dört daire tipi, tek kural: her şey aylık fiyata dahildir.',
			from: 'başlangıç',
			perMonth: '/ ay',
			viewPhotos: 'Fotoğrafları görün',
			close: 'Kapat',
			ask: 'Müsaitliği sorun',
			askMessage: (unit) => `Merhaba, uzun süreli konaklama için ${unit} ile ilgileniyorum.`
		},
		units: {
			studio: 'Stüdyo',
			oneBedroom: 'Tek yatak odalı daire',
			twoBedroom: 'İki yatak odalı daire',
			premium: 'Spa, havuz ve spor salonlu Premium'
		},
		premiumExtras: 'Havuz, spa ve spor salonu dahil',
		included: {
			title: 'Ek masraf yok',
			description: 'Her şey bu fiyata dahildir.',
			items: ['Tüm faturalar', 'Yüksek hızlı Wi-Fi', 'Binanın garajında özel park yeri'],
			premiumNote: 'Premium dairede havuz, spa ve spor salonu da fiyata dahildir.'
		},
		cta: {
			title: 'Taşınmaya hazır mısınız?',
			description: 'Daire tipini ve giriş tarihinizi bize yazın, size hızlıca dönelim.',
			button: "WhatsApp'tan bize ulaşın"
		}
	},
	zh: {
		metaTitle: '贝尔格莱德中长期公寓出租',
		metaDescription:
			'贝尔格莱德精装修公寓，可租住 1 至 12 个月。免押金，提供白卡登记，水电杂费、Wi-Fi 和车库车位均已包含在价格中。',
		language: '语言',
		hero: {
			eyebrow: '中长期租住',
			title: '您在贝尔格莱德的家，租期 1 至 12 个月',
			description: '家具家电齐全的公寓，租期灵活。每月一个价格，免押金，无隐藏费用。',
			viewApartments: '查看公寓',
			contact: '通过 WhatsApp 联系我们'
		},
		perks: [
			{ title: '免押金', text: '入住无需预付押金。' },
			{ title: '提供白卡', text: '我们为您办理居住登记。' },
			{ title: '1 至 12 个月', text: '租期灵活，配合您的计划。' }
		],
		apartments: {
			title: '选择您的公寓',
			description: '四种户型，同一原则：所有费用均包含在月租中。',
			from: '起价',
			perMonth: '/ 月',
			viewPhotos: '查看照片',
			close: '关闭',
			ask: '咨询空房',
			askMessage: (unit) => `您好，我想长期租住"${unit}"。`
		},
		units: {
			studio: '开间公寓',
			oneBedroom: '一室公寓',
			twoBedroom: '两室公寓',
			premium: '高级公寓（含水疗、泳池和健身房）'
		},
		premiumExtras: '含泳池、水疗和健身房',
		included: {
			title: '无额外费用',
			description: '所有费用均已包含在价格中。',
			items: ['所有账单', '高速 Wi-Fi', '公寓楼车库内的专属车位'],
			premiumNote: '高级公寓还包含泳池、水疗和健身房的使用。'
		},
		cta: {
			title: '准备好入住了吗？',
			description: '告诉我们您想要的户型和入住日期，我们会尽快回复您。',
			button: '通过 WhatsApp 联系我们'
		}
	}
};
