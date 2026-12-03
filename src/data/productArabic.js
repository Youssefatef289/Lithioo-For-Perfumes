import { cleanDisplayName } from '../utils/productMatching.js';

/** Arabic product names keyed by English name */
export const PRODUCT_NAMES_AR = {
  'Bleu de Chanel': 'بلو دي شانيل',
  'Boss Bottled': 'بوس بوتلد',
  Aventus: 'أفنتوس',
  Fahrenheit: 'فارنهايت',
  'Lacoste Black': 'لاكوست بلاك',
  'Acqua Di Gio': 'أكوا دي جيو',
  'The One': 'ذا وان',
  Legend: 'ليجند',
  'Stronger With You': 'سترونجر ويذ يو',
  'Boss The Scent': 'بوس ذا سينت',
  "Black XS L'Exces": 'بلاك إكس إس ليكسس',
  Eros: 'إيروس',
  'Ultra Male': 'ألترا ميل',
  'Lacoste White': 'لاكوست وايت',
  Voyage: 'فوياج',
  'Dunhill Desire': 'دنهل ديزاير',
  Y: 'واي',
  'One Million Elixir': 'وان ميليون إليكسير',
  'One Million Lucky': 'وان ميليون لاكي',
  Sauvage: 'سوفاج',
  'Azzaro Chrome': 'أزارو كروم',
  'Le Male Elixir': 'لو ميل إليكسير',
  'The Most Wanted': 'ذا موست وانتد',
  '212 Men NYC': '212 رجال نيويورك',
  'Marbelt Man': 'ماربلت مان',
  'Silver Mountain Water': 'سيلفر ماونتن ووتر',
  Phantom: 'فانتوم',
  Invictus: 'إنفكتوس',
  K: 'كيه',
  'Silver Scent': 'سيلفر سنت',
  'Yara Candy': 'يارا كاندي',
  'Moon Sparkle': 'مون سباركل',
  Idôle: 'آيدول',
  'Vanilla 28': 'فانيليا 28',
  'Good Girl': 'جود جيرل',
  'Escada Collection': 'مجموعة إسكادا',
  'La Nuit Trésor': 'لا نوي تريزور',
  Libre: 'ليبري',
  Scandal: 'سكاندال',
  'Roberto Cavalli': 'روبرتو كافالي',
  'Modern Princess': 'مودرن برينسيس',
  'Bare Vanilla': 'بير فانيليا',
  "Because It's You": 'بيكوز إتس يو',
  Bombshell: 'بومبشيل',
  'Agua Del Sol': 'أكوا ديل سول',
  'Black Opium': 'بلاك أوبيوم',
  'Vanilla Candy Rock Sugar': 'فانيليا كاندي روك شوغر',
  'Sí Passione': 'سي باشون',
  'Midnight Fantasy': 'ميدنايت فانتازي',
  Signature: 'سيجنيتشر',
  'Private Show': 'برايفت شو',
  Goddess: 'غوديس',
  'Black XS Potion': 'بلاك إكس إس بوشن',
  Sí: 'سي',
  'Roses Vanille': 'روز فانيل',
  "J'adore": 'جادور',
  'La Vie Est Belle': 'لا في إي بيل',
  Olympea: 'أولمبيا',
  Fantasy: 'فانتازي',
  'Burberry Her': 'بربري هير',
  'Very Sexy Now': 'فيري سكسي ناو',
  'Love Is Heavenly': 'لوف إز هيفنلي',
  'Wanted Girl': 'وانتد جيرل',
  'Paris Hilton': 'باريس هيلتون',
  'Miss Dior Chérie': 'ميس ديور شيري',
  'Katy Perry': 'كاتي بيري',
  Icon: 'أيكون',
  'Voce Viva': 'فوتشي فيفا',
  Xerjoff: 'زيرجوف',
  Maghnawi: 'مغناوي',
  'She Oud': 'شي عود',
  'Mukhalaat Maa El Thahab': 'مخاليط مع الذهب',
  'Amber Desire': 'عنبر ديزاير',
  'Musk Al Tahara': 'مسك الطهارة',
  'Musk Cherry': 'مسك شيري',
  'Black Afgano': 'بلاك أفغانو',
  Seqmesk: 'سقمسك',
  'Al Fares Al Asmar': 'الفارس الأسمر',
  'Silk Musk': 'سيلك مسك',
  Kalemat: 'كلمات',
  'Black Orchid': 'بلاك أوركيد',
  'Strawberry Musk': 'مسك الفراولة',
  'Al Ghareeb': 'الغريب',
  'Bianco Latte': 'بيانكو لاتيه',
  Kalan: 'كالان',
  'Jasphil Chill': 'جاسفيل تشيل',
  Layton: 'لايتون',
  'Musk Al Tahara Pomegranate': 'مسك الطهارة رمان',
  Tuxedo: 'توكسيدو',
  'Sweet Musk': 'سويت مسك',
  'Hersh Laheeb': 'حرش لاهب',
  Khamrah: 'خمرة',
  Percival: 'بيرسيفال',
  'Deja Vu': 'ديجا فو',
  'Stronger With You Amber': 'سترونجر ويذ يو عنبر',
  'Alf Leila Wa Leila (1001 Nights)': 'ألف ليلة وليلة',
  Hacivat: 'هاسيفات',
  'Al Hajar Al Aswad (The Black Stone)': 'الحجر الأسود',
  'Imperial Valley': 'إمبريال فالي',
  'Erba Pura': 'إيربا بورا',
  'Amber Malaki': 'عنبر ملكي',
  Daarej: 'دارج',
  Accento: 'أكسنتو',
  'Historic Sahara': 'هيستوريك صحراء',
  'Special Nisho': 'سبيشال نيشو',
  Megamare: 'ميجاماري',
  'Pomegranate Musk': 'مسك الرمان',
  'Sir Al Khulood': 'سر الخلود',
  Shaghaf: 'شغف',
  'Baccarat Rouge 540': 'باكارات روج 540',
  'Gobar El Thahab': 'جبار الذهب',
  'Arabians Tonka': 'عربيانز تونكا',
  'Ana Abiyedh': 'أنا أبيض',
  Manifesto: 'مانيفستو',
  'Al Khitam Musk': 'مسك الختام',
  'Black Star': 'بلاك ستار',
  'Blue Diamond Aqua': 'بلو دايموند أكوا',
  'Body Musk Arabic Collection': 'مسك الجسم المجموعة العربية',
  'Body Oud Cardamom': 'عود الجسم بالهيل',
  'Candy Musk': 'مسك كاندي',
  'Cedar of Lebanon': 'أرز لبنان',
  'Emerald Soul': 'إميرالد سول',
  'Brazilian Tobacco': 'تبغ برازيلي',
  'Black Carbon Diamond': 'بلاك كاربون دايموند',
  'Diamond Collection Mini 10 in 1': 'مجموعة دايموند ميني 10 في 1',
  'Al Shams Musk': 'مسك الشمس',
  'Irth Collection': 'مجموعة إرث',
  'Hair Length Oil': 'زيت طول الشعر',
  'Lady Sukoon': 'ليدي سكون',
  'Musk Collection': 'مجموعة المسك',
  'Nude Coral Diamond': 'نود كورال دايموند',
  'Prestige Black': 'بريستيج بلاك',
  'Prestige Ruby': 'بريستيج روبي',
  Serious: 'سيريوس',
  'Ranat Khalkhal': 'رنة خلكال',
  'Ranet Khalkhal': 'رنة خلكال',
  Royale: 'رويال',
  'Royale Blue': 'رويال بلو',
  'Satin Body Oud': 'ساتين بودي عود',
  Shahra: 'شهرة',
  'Spanish Tobacco': 'تبغ إسباني',
  'Summer Collection': 'مجموعة الصيف',
  'Tobacco Collection': 'مجموعة التبغ',
  'Tobacco Body Oud': 'عود الجسم تبغ',
  'Vintage Tobacco': 'تبغ فينتاج',
  'White Regent Diamond': 'وايت ريجنت دايموند',
};

export const BRANDS_AR = {
  Chanel: 'شانيل',
  'Hugo Boss': 'هيوغو بوس',
  Creed: 'كريد',
  Dior: 'ديور',
  Lacoste: 'لاكوست',
  Armani: 'أرماني',
  'Dolce & Gabbana': 'دولتشي آند غابانا',
  Montblanc: 'مون بلان',
  'Paco Rabanne': 'باكو رابان',
  Versace: 'فيرساتشي',
  'Jean Paul Gaultier': 'جان بول غوتييه',
  Nautica: 'نوتيكا',
  Dunhill: 'دنهيل',
  'Yves Saint Laurent (YSL)': 'إيف سان لوران',
  Azzaro: 'أزارو',
  'Carolina Herrera': 'كارولينا هيريرا',
  Lithioo: 'ليثيو',
  'Jacques Bogart': 'جاك بوجار',
  Lattafa: 'لطافة',
  Escada: 'إسكادا',
  Lancôme: 'لانكوم',
  Kayali: 'كايلي',
  'Roberto Cavalli': 'روبرتو كافالي',
  Lanvin: 'لانفين',
  "Victoria's Secret": 'فيكتوريا سيكرت',
  'Britney Spears': 'بريتني سبيرز',
  Burberry: 'بربري',
  Mancera: 'مانسيرا',
  Rasasi: 'رساسي',
  Afnan: 'أفنان',
  Nishane: 'نيشان',
  'Orto Parisi': 'أورتو باريسي',
  'Maison Francis Kurkdjian': 'فرانسيس كوردجيان',
  Montale: 'مونتال',
  'Swiss Arabian': 'سويس أريبيان',
  'Tom Ford': 'توم فورد',
  'Parfums de Marly': 'بارفوم دي مارلي',
  Nasomatto: 'ناسوماتو',
  'Arabian Oud': 'العربية للعود',
  Gissah: 'قصة',
  Chopard: 'شوبارد',
  Sospiro: 'سوسبيرو',
  'Al Khitam': 'الختام',
  IBRAQ: 'إبراق',
  'Diamond Collection': 'مجموعة دايموند',
  'Al Majed Oud': 'الماجد للعود',
  'Ibrahim Al Qurashi': 'إبراهيم القرشي',
  Irth: 'إرث',
  Jadayel: 'جدائل',
  'Lady Sukoon': 'ليدي سكون',
  Prestige: 'بريستيج',
  'Abdul Samad Al Qurashi': 'عبدالصمد القرشي',
  'Body Oud': 'بودي عود',
  Sahara: 'صحراء',
  'Lithioo Collection': 'مجموعة ليثيو',
};

export const SECTION_META_AR = {
  men: {
    category: 'عطر رجالي',
    description:
      'عطر رجالي راقٍ بثبات وقوة استثنائية. مثالي للنهار والمساء ويمنحك حضوراً واثقاً.',
    ingredientSets: [
      ['برغموت', 'أرز', 'فيتيفر', 'عنبر'],
      ['جريب فروت', 'لافندر', 'باتشولي', 'مسك'],
      ['هيل', 'جلد', 'تونكا', 'صندل'],
    ],
    benefitSets: [
      ['حضور جريء وواثق من الصباح حتى المساء', 'ثبات ممتاز على البشرة والملابس', 'مثالي للعمل والمناسبات'],
      ['افتتاحية منعشة مع قاعدة دافئة رجالية', 'انتشار متوازن يلفت الانتباه دون إزعاج', 'عطر مميز يعكس أسلوبك'],
    ],
  },
  women: {
    category: 'عطر نسائي',
    description:
      'عطر نسائي أنيق بمزيج راقٍ من الزهور والدفء. يترك أثراً فاخراً لا يُنسى.',
    ingredientSets: [
      ['ورد', 'ياسمين', 'فانيليا', 'مسك'],
      ['بيوني', 'كمثرى', 'عنبر', 'مسك أبيض'],
      ['زهر البرتقال', 'تونكا', 'صندل', 'باتشولي'],
    ],
    benefitSets: [
      ['أناقة ناعمة وملحوظة يومياً', 'تركيبة طويلة الأمد طوال اليوم', 'مثالي للمناسبات والاستخدام اليومي'],
      ['طابع أنثوي مشرق بلمسة ناعمة', 'عطر يستحق الإطراء ويشعرك بالفخامة', 'يتناسب من النهار إلى المساء'],
    ],
  },
  special: {
    category: 'مجموعة مميزة',
    description:
      'تركيبة حصرية مستوحاة من العطور النيش بعمق شرقي غني. لعشاق العطور الفاخرة المميزة.',
    ingredientSets: [
      ['عود', 'عنبر', 'زعفران', 'مسك'],
      ['ورد', 'عود', 'صندل', 'فانيليا'],
      ['بخور', 'عنبر رمادي', 'تونكا', 'بنزوين'],
    ],
    benefitSets: [
      ['بروفايل شرقي فاخر وثابت', 'عطر بارز للمساء والاحتفالات', 'زيوت فاخرة لانتشار عميق'],
      ['شخصية فريدة تبرز عن العطور الشائعة', 'مثالي للهدايا واللحظات الخاصة', 'قاعدة غنية تتطور بجمال على البشرة'],
    ],
  },
  original: {
    category: 'منتج أصلي',
    description:
      'عطر أصلي 100% من علامات موثوقة. عبوة أصلية وأداء طويل الأمد يمكنك الاعتماد عليه.',
    ingredientSets: [
      ['زيوت فاخرة', 'نوتات طبيعية', 'قاعدة ثابتة'],
      ['خلطة أصلية', 'انتشار قوي', 'طابع العلامة الأصلي'],
    ],
    benefitSets: [
      ['أصلي 100% — ليس تقليداً', 'علامة موثوقة بجودة مثبتة', 'مثالي للاستخدام الشخصي أو الهدايا'],
      ['متوفر بأحجام متعددة', 'ثبات قوي على البشرة والملابس'],
    ],
  },
};

export const INGREDIENTS_AR = {
  Bergamot: 'برغموت',
  Cedarwood: 'أرز',
  Vetiver: 'فيتيفر',
  Amber: 'عنبر',
  Grapefruit: 'جريب فروت',
  Lavender: 'لافندر',
  Patchouli: 'باتشولي',
  Musk: 'مسك',
  Cardamom: 'هيل',
  Leather: 'جلد',
  'Tonka Bean': 'تونكا',
  Sandalwood: 'صندل',
  Rose: 'ورد',
  Jasmine: 'ياسمين',
  Vanilla: 'فانيليا',
  Peony: 'بيوني',
  Pear: 'كمثرى',
  'White Musk': 'مسك أبيض',
  'Orange Blossom': 'زهر البرتقال',
  Oud: 'عود',
  Saffron: 'زعفران',
  Incense: 'بخور',
  Ambergris: 'عنبر رمادي',
  Benzoin: 'بنزوين',
  'Premium oils': 'زيوت فاخرة',
  'Natural accords': 'نوتات طبيعية',
  'Long-lasting base notes': 'قاعدة ثابتة',
  'Authentic blend': 'خلطة أصلية',
  'Rich projection': 'انتشار قوي',
  'Signature brand character': 'طابع العلامة الأصلي',
};

export const BENEFITS_AR = {
  'Bold, confident presence from morning to night': 'حضور جريء وواثق من الصباح حتى المساء',
  'Excellent longevity on skin and clothes': 'ثبات ممتاز على البشرة والملابس',
  'Ideal for work, events, and evenings out': 'مثالي للعمل والمناسبات',
  'Fresh opening with a warm, masculine dry-down': 'افتتاحية منعشة مع قاعدة دافئة رجالية',
  'Balanced sillage that turns heads without overwhelming': 'انتشار متوازن يلفت الانتباه',
  'A signature scent that defines your style': 'عطر مميز يعكس أسلوبك',
  'Soft yet noticeable aura for daily elegance': 'أناقة ناعمة وملحوظة يومياً',
  'Long-lasting formula for all-day freshness': 'تركيبة طويلة الأمد طوال اليوم',
  'Perfect for special occasions and everyday luxury': 'مثالي للمناسبات والاستخدام اليومي',
  'Feminine, radiant character with a smooth finish': 'طابع أنثوي مشرق بلمسة ناعمة',
  'Compliment-worthy scent that feels premium': 'عطر يستحق الإطراء ويشعرك بالفخامة',
  'Layers beautifully from day to evening': 'يتناسب من النهار إلى المساء',
  'Opulent, long-lasting oriental profile': 'بروفايل شرقي فاخر وثابت',
  'Statement scent for evenings and celebrations': 'عطر بارز للمساء والاحتفالات',
  'Premium oils for deep, luxurious projection': 'زيوت فاخرة لانتشار عميق',
  'Unique character that stands out from mass market': 'شخصية فريدة تبرز عن العطور الشائعة',
  'Ideal for gifting and special moments': 'مثالي للهدايا واللحظات الخاصة',
  'Rich dry-down that evolves beautifully on skin': 'قاعدة غنية تتطور بجمال على البشرة',
  '100% original — not an imitation': 'أصلي 100% — ليس تقليداً',
  'Trusted brand with proven quality': 'علامة موثوقة بجودة مثبتة',
  'Ideal for personal use or gifting': 'مثالي للاستخدام الشخصي أو الهدايا',
  'Available in multiple bottle sizes': 'متوفر بأحجام متعددة',
  'Strong longevity on skin and clothes': 'ثبات قوي على البشرة والملابس',
};

export const GALLERY_NAMES_TRANSLATION = {
  // Target items
  'بوكس اروجيت بينك': {
    nameEn: 'Assaf Box Rouge Pink',
    nameAr: 'عساف بوكس أروجيت بينك',
  },
  'عساف بوكس اروجيت بينك': {
    nameEn: 'Assaf Box Rouge Pink',
    nameAr: 'عساف بوكس أروجيت بينك',
  },
  'مجموعة ثلاثيه اورا عساف': {
    nameEn: 'Triple Aura Set',
    nameAr: 'مجموعة ثلاثية أورا عساف',
  },
  'مجموعة ثلاثية اورا': {
    nameEn: 'Triple Aura Set',
    nameAr: 'مجموعة ثلاثية أورا',
  },
  'بوكس ديفا من دخون الاماراتيه': {
    nameEn: 'Dakhoon Al Emarateya - Diva Box',
    nameAr: 'بوكس ديفا من دخون الإماراتية',
  },
  'بوكس (Special Edition 2) من دخون الاماراتيه': {
    nameEn: 'Dakhoon Al Emarateya - Special Edition 2 Box',
    nameAr: 'بوكس سبيشال إديشن 2 من دخون الإماراتية',
  },
  'Elviera Edition Yum Yum Set': {
    nameEn: 'Jean Antoine - Elviera Edition Yum Yum Set',
    nameAr: 'جان أنطوان - مجموعة إلفيرا إديشن يم يم',
  },
  'Elviera Edition Blush Set': {
    nameEn: 'Jean Antoine - Elviera Edition Blush Set',
    nameAr: 'جان أنطوان - مجموعة إلفيرا إديشن بلش',
  },
  'Elviera Edition imperio  Set': {
    nameEn: 'Jean Antoine - Elviera Edition Imperio Set',
    nameAr: 'جان أنطوان - مجموعة إلفيرا إديشن إمبريو',
  },
  'Elviera Edition imperio Set': {
    nameEn: 'Jean Antoine - Elviera Edition Imperio Set',
    nameAr: 'جان أنطوان - مجموعة إلفيرا إديشن إمبريو',
  },

  // Other Arabic cards across brands
  'صندوق الديسكفري 8 pic 10 ml 3800ج': {
    nameEn: 'Assaf Discovery Box 8 Pcs (10ml)',
    nameAr: 'صندوق الديسكفري من عساف 8 قطع (10 مل)',
  },
  'عطر فرانكل اماجنيشن عساف - 200مل  Assaf frankel imagination perfume  1900': {
    nameEn: 'Frankel Imagination by Assaf (200ml)',
    nameAr: 'عطر فرانكل إيماجينيشن من عساف (200 مل)',
  },
  'عطر ميس جريس انتنس للنساء من عساف - او دي بارفان - 100 مل 1900EGP': {
    nameEn: 'Miss Grey Intense by Assaf (100ml)',
    nameAr: 'عطر ميس جريس إنتنس للنساء من عساف (100 مل)',
  },
  'فرانكل ايماجنيشن 100مل 1700ج': {
    nameEn: 'Frankel Imagination (100ml)',
    nameAr: 'فرانكل إيماجينيشن (100 مل)',
  },
  'ليدي سوبريم- 100 مل 1700ج': {
    nameEn: 'Lady Supreme (100ml)',
    nameAr: 'ليدي سوبريم (100 مل)',
  },
  'ريسك كوميت - عساف 2700': {
    nameEn: 'Risk Comete by Assaf',
    nameAr: 'ريسك كوميت - عساف',
  },
  'وايلد كولت - عساف 2600': {
    nameEn: 'Wild Colt by Assaf',
    nameAr: 'وايلد كولت - عساف',
  },
  'WILD COLT 200ml 2500ج': {
    nameEn: 'Wild Colt (200ml)',
    nameAr: 'وايلد كولت (200 مل)',
  },
  'GRIS ERIK 100 ML 1700ج': {
    nameEn: 'Gris Erik (100ml)',
    nameAr: 'جريس إريك (100 مل)',
  },
  'GRIS ERIK 200ml  2500ج': {
    nameEn: 'Gris Erik (200ml)',
    nameAr: 'جريس إريك (200 مل)',
  },
  'Hook Blue 200 ML Perfumes 2500ج': {
    nameEn: 'Hook Blue (200ml)',
    nameAr: 'هوك بلو (200 مل)',
  },
  'MISS FLORA 100مل 1700ج': {
    nameEn: 'Miss Flora (100ml)',
    nameAr: 'ميس فلورا (100 مل)',
  },
  'Morning Girl 100 ml 1700ج': {
    nameEn: 'Morning Girl (100ml)',
    nameAr: 'مورنينج جيرل (100 مل)',
  },
  'Pink Lady 100مل 1700ج': {
    nameEn: 'Pink Lady (100ml)',
    nameAr: 'بينك ليدي (100 مل)',
  },
  'khalifa 100ml 1990ج': {
    nameEn: 'Khalifa (100ml)',
    nameAr: 'خليفة (100 مل)',
  },
  'عطر الدوحة سكاي لاين 100ml 1990ج': {
    nameEn: 'Doha Skyline (100ml)',
    nameAr: 'عطر الدوحة سكاي لاين (100 مل)',
  },
  'عطر سيجنتشر روز جولد من دخون الإمارات أو دو بارفان 100 مل 1900EGP': {
    nameEn: 'Signature Rose Gold by Dkhoon Emirates (100ml)',
    nameAr: 'عطر سيجنتشر روز جولد من دخون الإمارات (100 مل)',
  },
  'عطر دخون عود من دخون الإماراتية أو دو بارفان للجنسين - 100 مل 2000': {
    nameEn: 'Dkhoon Oud by Dkhoon Emirates (100ml)',
    nameAr: 'عطر دخون عود من دخون الإماراتية (100 مل)',
  },
  'عطر رنان في اي بي 100مل او دو بارفيوم 3000ج': {
    nameEn: 'Rannan VIP EDP (100ml)',
    nameAr: 'عطر رنان في آي بي (100 مل)',
  },
  'عطر لطافة عود مود للجنسين - او دي بارفان - 100 مل 1200': {
    nameEn: 'Lattafa Oud Mood (100ml)',
    nameAr: 'عطر لطافة عود مود (100 مل)',
  },
  'لافيرن الأزرق للرجال - ماء عطر - 100 مل 2600': {
    nameEn: 'Blue Laverne for Men (100ml)',
    nameAr: 'لافيرن الأزرق للرجال (100 مل)',
  },
  'مشاعر فضي 750': {
    nameEn: 'Mashaer Silver',
    nameAr: 'مشاعر فضي',
  },
  'عطر ريف 21 من ريف – 100 مل  للجنسين  750': {
    nameEn: 'Reef 21 (100ml)',
    nameAr: 'عطر ريف 21 (100 مل)',
  },
  'عطر عرب العلا 750': {
    nameEn: 'Arab Al-Ula',
    nameAr: 'عطر عرب العلا',
  },
  'التوباكو الجمايكي 100 مل 1700 ج': {
    nameEn: 'Jamaican Tobacco (100ml)',
    nameAr: 'التوباكو الجمايكي (100 مل)',
  },
  'التوباكو الدومينيكي 100 مل 1700ج': {
    nameEn: 'Dominican Tobacco (100ml)',
    nameAr: 'التوباكو الدومينيكي (100 مل)',
  },
  'التوباكو اليوناني 100 مل 1700ج': {
    nameEn: 'Greek Tobacco (100ml)',
    nameAr: 'التوباكو اليوناني (100 مل)',
  },
  'توق ورد محروق ج2600 50مل': {
    nameEn: 'Tooq Burnt Rose (50ml)',
    nameAr: 'توق ورد محروق (50 مل)',
  },
  'Candy Musk Al Majed Oud كاندي مسك من الماجد للعود (150مل للجنسين)': {
    nameEn: 'Candy Musk Al Majed Oud (150ml)',
    nameAr: 'كاندي مسك من الماجد للعود (150 مل)',
  },
  'ASSAF Lip Stick - 150ml  عساف عطر لب ستيك للنساء - 150مل2700EGP': {
    nameEn: 'Assaf Lip Stick (150ml)',
    nameAr: 'عساف عطر لب ستيك للنساء (150 مل)',
  },
  'RAEES-AURUM_ 180مل  2300ج': {
    nameEn: 'Raees Aurum (180ml)',
    nameAr: 'رئيس أوروم (180 مل)',
  },
  'rabiyat raees 2300ج': {
    nameEn: 'Raees Aurum (180ml)',
    nameAr: 'رئيس أوروم (180 مل)',
  },
  'Extrait de parfum Marmara 100 ml - French Avenue 2500ج': {
    nameEn: 'Marmara Extrait de Parfum - French Avenue (100ml)',
    nameAr: 'مرمرة إكستري دو بارفان (100 مل)',
  },
  'IBRAQ Ibrahim Al-Qurashi Al Shams musk EDP75 ml  ابراهيم القرشي عطر مسك الشمس للنساء - 75 مل': {
    nameEn: 'Al Shams Musk EDP by Ibrahim Al-Qurashi (75ml)',
    nameAr: 'عطر مسك الشمس من إبراهيم القرشي (75 مل)',
  },
  'IBRAQ Ibrahim Al-Qurashi Sunrise Melody 100 ML  إبراهيم القرشي عطر صن رايز ميلودي - 100مل 1900': {
    nameEn: 'Sunrise Melody by Ibrahim Al-Qurashi (100ml)',
    nameAr: 'عطر صن رايز ميلودي من إبراهيم القرشي (100 مل)',
  },
  'Asrar 100 ml 3200': {
    nameEn: 'Asrar (100ml)',
    nameAr: 'أسرار (100 مل)',
  },
  'Ehsas 100 ml 3000ح': {
    nameEn: 'Ehsas (100ml)',
    nameAr: 'إحساس (100 مل)',
  },
  'Ehsas Khas 100 ml 4200': {
    nameEn: 'Ehsas Khas (100ml)',
    nameAr: 'إحساس خاص (100 مل)',
  },
  'Titanium 100 ml3200ج': {
    nameEn: 'Titanium (100ml)',
    nameAr: 'تيتانيوم (100 مل)',
  },
  'طويق 100 مل 3200ج': {
    nameEn: 'Tuwaiq (100ml)',
    nameAr: 'طويق (100 مل)',
  },
  'فارس العربية 100 مل 3000ج': {
    nameEn: 'Faris Al Arabiya (100ml)',
    nameAr: 'فارس العربية (100 مل)',
  },
  'كلمات 100 مل 4200': {
    nameEn: 'Kalemat (100ml)',
    nameAr: 'كلمات (100 مل)',
  },
  'ماديرا ١٠٠ مل 4200ج': {
    nameEn: 'Madera (100ml)',
    nameAr: 'ماديرا (100 مل)',
  },
  'maghnawi-1': {
    nameEn: 'Maghnawi (100ml)',
    nameAr: 'مغناوي (100 مل)',
  },

  // Long marketplace titles that are shown as gallery-only cards. Keeping a
  // short, consistent title makes brand pages readable.
  'Arrogate Comete by Assaf for Unisex Eau de Parfum 200ml': {
    nameEn: 'Arrogate Comete (200 ml)',
    nameAr: 'أروجيت كوميت (200 مل)',
  },
  'Assaf Discovery Box 8 pic 25 ml': {
    nameEn: 'Assaf Discovery Box 8 Pcs (25 ml)',
    nameAr: 'صندوق الديسكفري من عساف 8 قطع (25 مل)',
  },
  'Assaf Distribution Package 5 Pieces 10 Ml': {
    nameEn: 'Assaf Distribution Package (5 x 10 ml)',
    nameAr: 'باكدج التوزيع من عساف (5 × 10 مل)',
  },
  'ASSAF GLITCH Eau De Parfum Arrogate Collection Long Lasting Fragrance for Men & Women 150ml': {
    nameEn: 'Assaf Glitch (150 ml)',
    nameAr: 'عساف جليتش (150 مل)',
  },
  'French Tobacco by Ibrahim Al Qurashi Extrait De Parfum 100 Ml Unisex': {
    nameEn: 'French Tobacco (100 ml)',
    nameAr: 'فرنش توباكو (100 مل)',
  },
  'IBRAQ Chasing Waves Eau De Perfume 100Ml For Women And Men': {
    nameEn: 'Chasing Waves (100 ml)',
    nameAr: 'تشيسينج ويفز (100 مل)',
  },
  'ibraq diamond collection Diamond Perfume Set 3 Pcs': {
    nameEn: 'Diamond Collection Set (3 Pcs)',
    nameAr: 'مجموعة دايموند (3 قطع)',
  },
  'Mini Collection 6 in 1 Eau de Parfum Set 6 x 10ml Mini Perfume Gift Set for Men & Women Long Lasting Luxury Fragrance Variety Pack': {
    nameEn: 'Mini Collection 6 in 1 (6 x 10 ml)',
    nameAr: 'مجموعة ميني 6 في 1 (6 × 10 مل)',
  },
  'Musk Collection By Ibraq 12 x 20 ml Eau De Parfum Unisex': {
    nameEn: 'Musk Collection (12 x 20 ml)',
    nameAr: 'مجموعة المسك (12 × 20 مل)',
  },
  'vintage tobacco': {
    nameEn: 'Vintage Tobacco',
    nameAr: 'فينتاج توباكو',
  },
  'Couture by Dukhoon Emirates Eau de Parfum 100 ml': {
    nameEn: 'Couture (100 ml)',
    nameAr: 'كوتور (100 مل)',
  },
  'Discovery Set Distributions from Match 6 Perfume Sprays with Sachets': {
    nameEn: 'Match Discovery Set (6 Sprays)',
    nameAr: 'مجموعة ديسكفري من ماتش (6 بخاخات)',
  },
  'Match Box 9 Pic 20ml Match Musk Collection': {
    nameEn: 'Match Musk Collection Box (9 x 20 ml)',
    nameAr: 'بوكس مجموعة مسك ماتش (9 × 20 مل)',
  },
  'Match 6 Perfume Set 10ml': {
    nameEn: 'Match 6 Perfume Set (10 ml)',
    nameAr: 'مجموعة ماتش 6 عطور (10 مل)',
  },
  'Rasasi Hawas Ice for Men Eau de Parfum Spray 3.4 Oz 100 ml': {
    nameEn: 'Hawas Ice (100 ml)',
    nameAr: 'هواس آيس (100 مل)',
  },
  "Rasasi Men's Hawas Kobra EDP Spray 3.4 oz Fragrances": {
    nameEn: 'Hawas Kobra (3.4 oz)',
    nameAr: 'هواس كوبرا (3.4 أونصة)',
  },
  'Hawas Elixir for Men Eau de Parfum 100ml': {
    nameEn: 'Hawas Elixir (100 ml)',
    nameAr: 'هواس إليكسير (100 مل)',
  },
  'Princess Reef Perfume for Women 100 ml': {
    nameEn: 'Princess Reef (100 ml)',
    nameAr: 'برينسيس ريف (100 مل)',
  },
  '9Pm Diva Afnan 100ml': {
    nameEn: '9 PM Diva (100 ml)',
    nameAr: '9 بي إم ديفا (100 مل)',
  },
  'Rare Reef by Afnan for Men Extrait de Parfum 100ml': {
    nameEn: 'Rare Reef (100 ml)',
    nameAr: 'رار ريف (100 مل)',
  },
  '99 White Eau de Parfum 15ml': {
    nameEn: '99 White (15 ml)',
    nameAr: '99 وايت (15 مل)',
  },
  'AL MAJED FOR OUD MISTRAL': {
    nameEn: 'Mistral',
    nameAr: 'ميسترال',
  },
  'Aris From Classic Collection 150ml EDP': {
    nameEn: 'Aris Classic Collection (150 ml)',
    nameAr: 'أريس من مجموعة كلاسيك (150 مل)',
  },
  'عطر البرنس من مجموعة كلاسيك 100مل او دو بارفيوم': {
    nameEn: 'Al Prince Classic Collection (100 ml)',
    nameAr: 'عطر البرنس من مجموعة كلاسيك (100 مل)',
  },
  'LAVERNE I WAS HERE 100ml': {
    nameEn: 'I Was Here (100 ml)',
    nameAr: 'آي واز هير (100 مل)',
  },
  'أمير العرب': {
    nameEn: 'Amir Al Arab',
    nameAr: 'أمير العرب',
  },
};

const cleanNameStr = (str) =>
  (str || '')
    .toLowerCase()
    .replace(/[×✕]/g, 'x')
    .replace(/\s*\(\s*\d+\s*(?:ml)?\s*\)/gi, '')
    .replace(/\s*\(\s*\d+\s*\)\s*(?:\d{3,4}\s*(?:egp|ج)?)?$/gi, '')
    .replace(/(?:\d{3,4}\s*(?:egp|ج)?)\s*\(\s*\d+\s*\)$/gi, '')
    .replace(/\s*\(\s*\d+\s*\)\s*$/g, '')
    .replace(/[\s\-_#]+(\d+|[a-z])\s*$/gi, '')
    .replace(/[\s\-_#]+$/g, '')
    .replace(/[^a-z0-9\u0600-\u06FF]/g, '')
    .trim();

export const resolveGalleryProductNames = (rawName) => {
  const candidates = new Set([
    cleanNameStr(rawName),
    cleanNameStr(cleanDisplayName(rawName)),
  ]);
  for (const [k, v] of Object.entries(GALLERY_NAMES_TRANSLATION)) {
    if (candidates.has(cleanNameStr(k))) {
      return v;
    }
  }

  const hasArabic = /[\u0600-\u06FF]/.test(rawName);
  if (!hasArabic) {
    return {
      nameEn: rawName,
      nameAr: PRODUCT_NAMES_AR[rawName] || rawName,
    };
  }

  return {
    nameEn: rawName,
    nameAr: rawName,
  };
};
