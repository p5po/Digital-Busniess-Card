import type { BusinessCardData, CardThemeId, Language } from '../types/card';

export interface Translations {
  appName: string;
  appTagline: string;
  navEdit: string;
  navPreview: string;
  loadSample: string;
  clearForm: string;
  drafts: string;
  langToggleLabel: string;
  builderTitle: string;
  builderSubtitle: string;
  sectionIdentity: string;
  sectionContact: string;
  sectionSocials: string;
  sectionAppearance: string;
  requiredBadge: string;
  optionalBadge: string;
  fullNameLabel: string;
  fullNamePlaceholder: string;
  jobTitleLabel: string;
  jobTitlePlaceholder: string;
  companyNameLabel: string;
  companyNamePlaceholder: string;
  bioLabel: string;
  bioPlaceholder: string;
  photoLabel: string;
  photoUpload: string;
  photoChange: string;
  photoRemove: string;
  photoCropAction: string;
  logoLabel: string;
  logoUpload: string;
  logoChange: string;
  logoRemove: string;
  phoneLabel: string;
  phonePlaceholder: string;
  emailLabel: string;
  emailPlaceholder: string;
  linkedinLabel: string;
  linkedinPlaceholder: string;
  xLabel: string;
  xPlaceholder: string;
  instagramLabel: string;
  instagramPlaceholder: string;
  whatsappLabel: string;
  whatsappPlaceholder: string;
  websiteLabel: string;
  websitePlaceholder: string;
  themeLabel: string;
  themes: Record<CardThemeId, { name: string }>;
  customColorsLabel: string;
  customColorsHint: string;
  primaryColorLabel: string;
  secondaryColorLabel: string;
  accentColorLabel: string;
  resetColors: string;
  customizedBadge: string;
  quickSwatchesLabel: string;
  pageBgLabel: string;
  pageBgHint: string;
  pageBgReset: string;
  avatarShapeLabel: string;
  avatarCircle: string;
  avatarRounded: string;
  livePreviewLabel: string;
  publicViewPreviewBtn: string;
  saveContactBtn: string;
  saveContactSuccess: string;
  shareBtn: string;
  copyLinkBtn: string;
  copiedToast: string;
  qrBtn: string;
  walletBtn: string;
  callAction: string;
  emailAction: string;
  whatsappAction: string;
  digitalPassBadge: string;
  emptyNamePreview: string;
  emptyTitlePreview: string;
  emptyBioHint: string;
  validationRequired: string;
  validationEmail: string;
  validationBanner: string;
  qrTitle: string;
  qrSubtitle: string;
  qrModeUrl: string;
  qrModeVcard: string;
  qrVcardWarning: string;
  qrDownloadPng: string;
  qrStripLabel: string;
  qrStripHint: string;
  close: string;
  cropTitle: string;
  cropSubtitle: string;
  cropZoom: string;
  cropReset: string;
  cropApply: string;
  cancel: string;
  walletTitle: string;
  walletSubtitle: string;
  appleWalletLabel: string;
  googleWalletLabel: string;
  walletIssueAppleBtn: string;
  walletIssueGoogleBtn: string;
  walletIssuing: string;
  walletStatusConfigured: string;
  walletStatusNeedsCreds: string;
  walletStatusLocalPreview: string;
  walletStatusDesc: string;
  walletIssuedFileToast: string;
  walletIssuedUrlToast: string;
  walletMissingVarsLabel: string;
  walletDownloadJson: string;
  walletPayloadTitle: string;
  walletCopyPayload: string;
  walletEndpointNote: string;
  draftsTitle: string;
  draftsSubtitle: string;
  draftNamePlaceholder: string;
  draftSaveCurrent: string;
  draftLoad: string;
  draftDelete: string;
  draftEmpty: string;
  publicCreateOwn: string;
  publicEditCopy: string;
  urlTrimmedNotice: string;
  minimalModeBtn: string;
  minimalExitBtn: string;
  minimalModeHint: string;
  installAppBtn: string;
  installTitle: string;
  installSubtitle: string;
  installPrimaryAndroid: string;
  installCardOnlyBadge: string;
  installAlreadyInstalled: string;
  installAlreadyInstalledDesc: string;
  installTabIos: string;
  installTabAndroid: string;
  installIosSafariTitle: string;
  installIosStep1: string;
  installIosStep2: string;
  installIosStep3: string;
  installIosOtherWarning: string;
  installAndroidManualTitle: string;
  installAndroidStep1: string;
  installAndroidStep2: string;
  installAndroidStep3: string;
  installDesktopNote: string;
  installCopyUrlBtn: string;
  installOpenCardUrlBtn: string;
  installOpensDirectlyNote: string;
  installIosPermanentBannerTitle: string;
  installIosPermanentBannerDesc: string;
  installIosPermanentBannerCta: string;
  installIosMediaTrimmedNote: string;
  installIosSavedForeverBadge: string;
  motionEnableBtn: string;
  motionOnLabel: string;
  motionOffLabel: string;
  motionReducedLabel: string;
  motionDeniedToast: string;
  motionEnabledToast: string;
}

export const TRANSLATIONS: Record<Language, Translations> = {
  en: {
    appName: 'Monogram',
    appTagline: 'Executive Digital Pass',
    navEdit: 'Edit',
    navPreview: 'Preview',
    loadSample: 'Sample',
    clearForm: 'Clear',
    drafts: 'Drafts',
    langToggleLabel: 'العربية',
    builderTitle: 'Card Builder',
    builderSubtitle: 'Updates your digital pass in real time. No account required.',
    sectionIdentity: 'Identity & Media',
    sectionContact: 'Direct Contact',
    sectionSocials: 'Social & Web Links',
    sectionAppearance: 'Pass Appearance',
    requiredBadge: 'Required',
    optionalBadge: 'Optional',
    fullNameLabel: 'Full Name',
    fullNamePlaceholder: 'e.g. Tariq Al-Mansoor',
    jobTitleLabel: 'Job Title / Position',
    jobTitlePlaceholder: 'e.g. Managing Director, Capital Advisory',
    companyNameLabel: 'Company Name',
    companyNamePlaceholder: 'e.g. Meridian Partners',
    bioLabel: 'Bio / Tagline',
    bioPlaceholder: 'Brief executive summary, focus area, or city (max 160 chars)',
    photoLabel: 'Personal Photo',
    photoUpload: 'Upload photo',
    photoChange: 'Replace',
    photoRemove: 'Remove',
    photoCropAction: 'Adjust crop',
    logoLabel: 'Company Logo',
    logoUpload: 'Upload logo',
    logoChange: 'Replace',
    logoRemove: 'Remove',
    phoneLabel: 'Phone Number',
    phonePlaceholder: '+971 50 482 1900',
    emailLabel: 'Email Address',
    emailPlaceholder: 'tariq@meridianpartners.co',
    linkedinLabel: 'LinkedIn',
    linkedinPlaceholder: 'linkedin.com/in/tariqalmansoor',
    xLabel: 'X / Twitter',
    xPlaceholder: '@tariqmansoor or x.com/handle',
    instagramLabel: 'Instagram',
    instagramPlaceholder: '@handle or instagram.com/handle',
    whatsappLabel: 'WhatsApp',
    whatsappPlaceholder: '+971 50 482 1900 or wa.me/...',
    websiteLabel: 'Website',
    websitePlaceholder: 'https://meridianpartners.co',
    themeLabel: 'Color Palette Presets',
    themes: {
      'classic-dark': { name: 'Classic Dark' },
      'clean-white': { name: 'Clean White' },
      'corporate-blue': { name: 'Corporate Blue' },
      'emerald-sovereign': { name: 'Emerald' },
      'burgundy-exec': { name: 'Burgundy' },
      'warm-sand': { name: 'Warm Sand' },
      'slate-graphite': { name: 'Slate Graphite' },
      'midnight-indigo': { name: 'Midnight Indigo' },
      'forest-olive': { name: 'Olive Reserve' },
      'espresso-copper': { name: 'Espresso Copper' },
      'platinum-mist': { name: 'Platinum Steel' },
      'royal-plum': { name: 'Royal Plum' },
      'teal-horizon': { name: 'Teal Horizon' },
      'crimson-ink': { name: 'Crimson Ink' },
    },
    customColorsLabel: 'Custom Colors (Up to 3)',
    customColorsHint: 'Pick 1, 2, or 3 colors freely. Text contrast adjusts automatically.',
    primaryColorLabel: 'Primary',
    secondaryColorLabel: 'Secondary',
    accentColorLabel: 'Accent',
    resetColors: 'Reset to preset',
    customizedBadge: 'Custom',
    quickSwatchesLabel: 'Quick swatches',
    pageBgLabel: 'Page Background',
    pageBgHint: 'Outer backdrop color in public & Card-Only view. Labels adapt automatically for contrast.',
    pageBgReset: 'Reset',
    avatarShapeLabel: 'Photo Frame',
    avatarCircle: 'Circular',
    avatarRounded: 'Rounded Square',
    livePreviewLabel: 'Live Mobile Pass',
    publicViewPreviewBtn: 'Open Public View',
    saveContactBtn: 'Save to Contacts',
    saveContactSuccess: 'vCard (.vcf) downloaded',
    shareBtn: 'Share',
    copyLinkBtn: 'Copy Link',
    copiedToast: 'Share link copied',
    qrBtn: 'QR Code',
    walletBtn: 'Wallet',
    callAction: 'Call',
    emailAction: 'Email',
    whatsappAction: 'WhatsApp',
    digitalPassBadge: 'DIGITAL CARD',
    emptyNamePreview: 'Your Full Name',
    emptyTitlePreview: 'Job Title / Position',
    emptyBioHint: 'Your headline or bio appears here as you type.',
    validationRequired: 'This field is required',
    validationEmail: 'Enter a valid email address',
    validationBanner: 'Complete Name, Job Title, Phone, and Email before exporting or sharing.',
    qrTitle: 'Quick Scan QR',
    qrSubtitle: 'Scan with any phone camera to open the card or import contact details.',
    qrModeUrl: 'Card Link',
    qrModeVcard: 'Direct vCard',
    qrVcardWarning: 'Direct vCard QR omits embedded images for fast camera scanning.',
    qrDownloadPng: 'Download PNG',
    qrStripLabel: 'SCAN TO CONNECT',
    qrStripHint: 'Tap to enlarge QR',
    close: 'Close',
    cropTitle: 'Adjust Portrait Crop',
    cropSubtitle: 'Drag to position and use the slider to zoom inside the frame.',
    cropZoom: 'Zoom',
    cropReset: 'Reset',
    cropApply: 'Apply Photo',
    cancel: 'Cancel',
    walletTitle: 'Apple & Google Wallet',
    walletSubtitle: 'Connected to /api/wallet/apple & /api/wallet/google serverless signers.',
    appleWalletLabel: 'Apple Wallet (.pkpass)',
    googleWalletLabel: 'Google Wallet',
    walletIssueAppleBtn: 'Add to Apple Wallet (.pkpass)',
    walletIssueGoogleBtn: 'Save to Google Wallet',
    walletIssuing: 'Generating signed pass...',
    walletStatusConfigured: 'Signer Ready · Live Pass Issuance Active',
    walletStatusNeedsCreds: 'API Route Ready · Add Signing Secrets to Issue',
    walletStatusLocalPreview: 'Local Vite Mode · Deploy on Vercel (or run vercel dev) for API Signing',
    walletStatusDesc:
      'Apple .pkpass bundles require Apple Developer Pass Type certificates, and Google Wallet requires a Service Account JWT key. Add the variables below in Vercel Project Settings (see .env.example).',
    walletIssuedFileToast: 'Signed .pkpass downloaded.',
    walletIssuedUrlToast: 'Opened Google Wallet save link.',
    walletMissingVarsLabel: 'Required server environment variables:',
    walletDownloadJson: 'Download JSON',
    walletPayloadTitle: 'Pass Payload',
    walletCopyPayload: 'Copy JSON',
    walletEndpointNote: 'Signed via /api/wallet/* when server credentials are set.',
    draftsTitle: 'Saved Drafts',
    draftsSubtitle: 'Stored locally in your browser. Zero signup required.',
    draftNamePlaceholder: 'Draft label (e.g. Executive EN)',
    draftSaveCurrent: 'Save Current',
    draftLoad: 'Load',
    draftDelete: 'Delete',
    draftEmpty: 'No saved drafts yet. Your active edits auto-save automatically.',
    publicCreateOwn: 'Make your own',
    publicEditCopy: 'Edit a copy',
    urlTrimmedNotice: 'Link compressed for sharing',
    minimalModeBtn: 'Card Only',
    minimalExitBtn: 'Full View',
    minimalModeHint: 'Minimal data-only presentation',
    installAppBtn: 'Add to Home Screen',
    installTitle: 'Save Card as Home Screen App',
    installSubtitle: 'Opens straight to this card (not the builder) on iPhone & Android.',
    installPrimaryAndroid: 'Install Card App',
    installCardOnlyBadge: 'Card-Only Mode',
    installAlreadyInstalled: 'Already installed as an app',
    installAlreadyInstalledDesc: 'This card is running in standalone Home Screen mode.',
    installTabIos: 'iPhone / iPad (iOS)',
    installTabAndroid: 'Android',
    installIosSafariTitle: 'Safari · Add to Home Screen',
    installIosStep1: 'Tap the Share button at the bottom of Safari.',
    installIosStep2: 'Scroll down and choose “Add to Home Screen”.',
    installIosStep3: 'Confirm the card name and tap “Add”.',
    installIosOtherWarning: 'On iPhone/iPad, Apple only allows Home Screen apps from Safari. Copy this card link and open it in Safari.',
    installAndroidManualTitle: 'Chrome / Edge · Install App',
    installAndroidStep1: 'Tap the browser menu (⋮) in the top corner.',
    installAndroidStep2: 'Choose “Install app” or “Add to Home screen”.',
    installAndroidStep3: 'Confirm to pin this card directly to your Home Screen.',
    installDesktopNote: 'You can also install on desktop Chromium browsers or scan/copy the card link onto your phone.',
    installCopyUrlBtn: 'Copy Card Link',
    installOpenCardUrlBtn: 'Pin Current Card URL',
    installOpensDirectlyNote: 'Saved permanently on your device via URL payload, offline cache, and persistent local storage until you delete the icon.',
    installIosPermanentBannerTitle: 'Save this card to your iPhone',
    installIosPermanentBannerDesc: 'Keep it on your Home Screen permanently (even offline) until you delete it.',
    installIosPermanentBannerCta: 'Save Now',
    installIosMediaTrimmedNote: 'Image was large for the link, so text and colors are locked inside the icon URL while media stays cached locally.',
    installIosSavedForeverBadge: 'Stays until deleted',
    motionEnableBtn: 'Enable Motion',
    motionOnLabel: 'Motion On',
    motionOffLabel: 'Motion Paused',
    motionReducedLabel: 'Reduced Motion',
    motionDeniedToast: 'Motion access denied. Pointer tilt remains available on desktop.',
    motionEnabledToast: '3D gyroscope motion enabled',
  },
  ar: {
    appName: 'مونوغرام',
    appTagline: 'بطاقة أعمال رقمية تنفيذية',
    navEdit: 'تعديل',
    navPreview: 'معاينة',
    loadSample: 'نموذج',
    clearForm: 'مسح',
    drafts: 'المسودات',
    langToggleLabel: 'English',
    builderTitle: 'مصمم البطاقة',
    builderSubtitle: 'تحديث فوري لمعاينة بطاقتك الرقمية دون الحاجة لتسجيل حساب.',
    sectionIdentity: 'الهوية والوسائط',
    sectionContact: 'بيانات التواصل المباشر',
    sectionSocials: 'الروابط والحسابات',
    sectionAppearance: 'مظهر البطاقة',
    requiredBadge: 'مطلوب',
    optionalBadge: 'اختياري',
    fullNameLabel: 'الاسم الكامل',
    fullNamePlaceholder: 'مثال: طارق المنصور',
    jobTitleLabel: 'المسمى الوظيفي',
    jobTitlePlaceholder: 'مثال: المدير التنفيذي للاستشارات المالية',
    companyNameLabel: 'اسم الشركة',
    companyNamePlaceholder: 'مثال: ميريديان بارتنرز',
    bioLabel: 'نبذة مختصرة',
    bioPlaceholder: 'ملخص تنفيذي موجز أو مجال التخصص (بحد أقصى 160 حرفاً)',
    photoLabel: 'الصورة الشخصية',
    photoUpload: 'رفع صورة',
    photoChange: 'تغيير',
    photoRemove: 'إزالة',
    photoCropAction: 'تعديل القص',
    logoLabel: 'شعار الشركة',
    logoUpload: 'رفع الشعار',
    logoChange: 'تغيير',
    logoRemove: 'إزالة',
    phoneLabel: 'رقم الهاتف',
    phonePlaceholder: '+966 50 482 1900',
    emailLabel: 'البريد الإلكتروني',
    emailPlaceholder: 'tariq@meridianpartners.co',
    linkedinLabel: 'لينكدإن',
    linkedinPlaceholder: 'linkedin.com/in/tariqalmansoor',
    xLabel: 'إكس (تويتر)',
    xPlaceholder: '@tariqmansoor أو x.com/handle',
    instagramLabel: 'إنستغرام',
    instagramPlaceholder: '@handle أو instagram.com/handle',
    whatsappLabel: 'واتساب',
    whatsappPlaceholder: '+966 50 482 1900 أو wa.me/...',
    websiteLabel: 'الموقع الإلكتروني',
    websitePlaceholder: 'https://meridianpartners.co',
    themeLabel: 'باقة الألوان الجاهزة',
    themes: {
      'classic-dark': { name: 'داكن كلاسيكي' },
      'clean-white': { name: 'أبيض نقي' },
      'corporate-blue': { name: 'أزرق مؤسسي' },
      'emerald-sovereign': { name: 'زمردي' },
      'burgundy-exec': { name: 'عنابي تنفيذي' },
      'warm-sand': { name: 'رملي دافئ' },
      'slate-graphite': { name: 'جرافيت رمادي' },
      'midnight-indigo': { name: 'نيلي داكن' },
      'forest-olive': { name: 'زيتوني داكن' },
      'espresso-copper': { name: 'إسبريسو نحاسي' },
      'platinum-mist': { name: 'بلاتيني فاتح' },
      'royal-plum': { name: 'أرجواني ملكي' },
      'teal-horizon': { name: 'أزرق مخضر' },
      'crimson-ink': { name: 'فحمي قرمزي' },
    },
    customColorsLabel: 'ألوان مخصصة (حتى 3 ألوان)',
    customColorsHint: 'اختر لوناً أو اثنين أو ثلاثة بحرية؛ يتكيف تباين النصوص تلقائياً.',
    primaryColorLabel: 'الأساسي',
    secondaryColorLabel: 'الثانوي',
    accentColorLabel: 'التمييز',
    resetColors: 'إعادة للنمط',
    customizedBadge: 'مخصص',
    quickSwatchesLabel: 'ألوان سريعة',
    pageBgLabel: 'خلفية الصفحة',
    pageBgHint: 'لون الخلفية الخارجية في العرض العام وعرض البطاقة فقط. تتكيف الألوان تلقائياً للتباين.',
    pageBgReset: 'إعادة',
    avatarShapeLabel: 'إطار الصورة',
    avatarCircle: 'دائري',
    avatarRounded: 'مربع بحواف دائرية',
    livePreviewLabel: 'معاينة البطاقة المباشرة',
    publicViewPreviewBtn: 'فتح العرض العام',
    saveContactBtn: 'حفظ في جهات الاتصال',
    saveContactSuccess: 'تم تنزيل ملف vCard (.vcf)',
    shareBtn: 'مشاركة',
    copyLinkBtn: 'نسخ الرابط',
    copiedToast: 'تم نسخ رابط البطاقة',
    qrBtn: 'رمز QR',
    walletBtn: 'المحفظة',
    callAction: 'اتصال',
    emailAction: 'بريد',
    whatsappAction: 'واتساب',
    digitalPassBadge: 'بطاقة رقمية',
    emptyNamePreview: 'الاسم الكامل',
    emptyTitlePreview: 'المسمى الوظيفي',
    emptyBioHint: 'ستظهر النبذة التعريفية هنا فور كتابتها.',
    validationRequired: 'هذا الحقل مطلوب',
    validationEmail: 'يرجى إدخال بريد إلكتروني صحيح',
    validationBanner: 'يرجى إكمال الاسم والمسمى الوظيفي والهاتف والبريد قبل الحفظ أو المشاركة.',
    qrTitle: 'مسح سريع عبر QR',
    qrSubtitle: 'امسح الرمز بكاميرا الهاتف لفتح البطاقة أو حفظ جهة الاتصال مباشرة.',
    qrModeUrl: 'رابط البطاقة',
    qrModeVcard: 'بطاقة vCard مباشرة',
    qrVcardWarning: 'رمز vCard المباشر يستثني الصور المدمجة لضمان سرعة المسح بالكاميرا.',
    qrDownloadPng: 'تنزيل PNG',
    qrStripLabel: 'امسح للتواصل',
    qrStripHint: 'اضغط لتكبير الرمز',
    close: 'إغلاق',
    cropTitle: 'تعديل قص الصورة الشخصية',
    cropSubtitle: 'اسحب لتحريك الصورة واستخدم شريط التكبير لضبط الإطار.',
    cropZoom: 'تكبير',
    cropReset: 'إعادة ضبط',
    cropApply: 'اعتماد الصورة',
    cancel: 'إلغاء',
    walletTitle: 'محفظة Apple و Google',
    walletSubtitle: 'متصل بنقاط التوقيع البرمجية /api/wallet/apple و /api/wallet/google.',
    appleWalletLabel: 'Apple Wallet (.pkpass)',
    googleWalletLabel: 'Google Wallet',
    walletIssueAppleBtn: 'إضافة إلى Apple Wallet (.pkpass)',
    walletIssueGoogleBtn: 'حفظ في Google Wallet',
    walletIssuing: 'جارٍ إنشاء البطاقة الموقعة...',
    walletStatusConfigured: 'الخادم جاهز · الإصدار المباشر مفعّل',
    walletStatusNeedsCreds: 'واجهة API جاهزة · أضف مفاتيح التوقيع للتفعيل',
    walletStatusLocalPreview: 'وضع Vite المحلي · انشر على Vercel أو شغّل vercel dev لتفعيل التوقيع',
    walletStatusDesc:
      'تتطلب ملفات Apple (.pkpass) شهادة مطور Apple، كما تتطلب Google Wallet مفتاح حساب خدمة JWT. أضف المتغيرات أدناه في إعدادات Vercel (راجع .env.example).',
    walletIssuedFileToast: 'تم تنزيل ملف .pkpass الموقع.',
    walletIssuedUrlToast: 'تم فتح رابط الحفظ في Google Wallet.',
    walletMissingVarsLabel: 'متغيرات البيئة المطلوبة على الخادم:',
    walletDownloadJson: 'تنزيل JSON',
    walletPayloadTitle: 'بيانات البطاقة',
    walletCopyPayload: 'نسخ JSON',
    walletEndpointNote: 'يتم التوقيع عبر /api/wallet/* عند ضبط المفاتيح على الخادم.',
    draftsTitle: 'المسودات المحفوظة',
    draftsSubtitle: 'محفوظة محلياً في متصفحك دون الحاجة لتسجيل الدخول.',
    draftNamePlaceholder: 'اسم المسودة (مثال: البطاقة العربية)',
    draftSaveCurrent: 'حفظ الحالية',
    draftLoad: 'فتح',
    draftDelete: 'حذف',
    draftEmpty: 'لا توجد مسودات محفوظة بعد. يتم حفظ تعديلاتك الحالية تلقائياً.',
    publicCreateOwn: 'صمّم بطاقتك',
    publicEditCopy: 'تعديل نسخة',
    urlTrimmedNotice: 'تم ضغط الرابط للمشاركة',
    minimalModeBtn: 'البطاقة فقط',
    minimalExitBtn: 'العرض الكامل',
    minimalModeHint: 'عرض نظيف للبطاقة فقط',
    installAppBtn: 'إضافة للشاشة الرئيسية',
    installTitle: 'حفظ البطاقة كتطبيق على الشاشة الرئيسية',
    installSubtitle: 'يفتح مباشرة على هذه البطاقة (وليس المحرر) على iPhone و Android.',
    installPrimaryAndroid: 'تثبيت تطبيق البطاقة',
    installCardOnlyBadge: 'وضع البطاقة فقط',
    installAlreadyInstalled: 'مثبت كتطبيق بالفعل',
    installAlreadyInstalledDesc: 'تعمل هذه البطاقة الآن في وضع التطبيق المستقل على الشاشة الرئيسية.',
    installTabIos: 'iPhone / iPad (iOS)',
    installTabAndroid: 'Android',
    installIosSafariTitle: 'Safari · إضافة إلى الشاشة الرئيسية',
    installIosStep1: 'اضغط على زر المشاركة في أسفل متصفح Safari.',
    installIosStep2: 'مرّر للأسفل واختر «إضافة إلى الشاشة الرئيسية».',
    installIosStep3: 'تأكد من اسم البطاقة ثم اضغط «إضافة».',
    installIosOtherWarning: 'في iPhone/iPad، تسمح Apple بإضافة التطبيقات من متصفح Safari فقط. انسخ رابط البطاقة وافتحه في Safari.',
    installAndroidManualTitle: 'Chrome / Edge · تثبيت التطبيق',
    installAndroidStep1: 'اضغط على قائمة المتصفح (⋮) في الزاوية العلوية.',
    installAndroidStep2: 'اختر «تثبيت التطبيق» أو «الإضافة إلى الشاشة الرئيسية».',
    installAndroidStep3: 'أكد التثبيت لإظهار أيقونة البطاقة مباشرة على الشاشة الرئيسية.',
    installDesktopNote: 'يمكنك أيضاً التثبيت على متصفحات سطح المكتب (Chrome / Edge) أو نسخ الرابط وفتحه على هاتفك.',
    installCopyUrlBtn: 'نسخ رابط البطاقة',
    installOpenCardUrlBtn: 'تثبيت رابط البطاقة الحالي',
    installOpensDirectlyNote: 'تُحفظ البطاقة بشكل دائم داخل رابط الأيقونة والذاكرة المحلية والكاش وتعمل بدون إنترنت حتى تحذفها بنفسك.',
    installIosPermanentBannerTitle: 'احفظ البطاقة في جوالك iPhone',
    installIosPermanentBannerDesc: 'تُحفظ على الشاشة الرئيسية للأبد وتعمل حتى بدون إنترنت لين تحذفها.',
    installIosPermanentBannerCta: 'احفظها الآن',
    installIosMediaTrimmedNote: 'حجم الصورة كبير على الرابط، فتم تثبيت النصوص والألوان داخل رابط الأيقونة مع حفظ الصورة محلياً.',
    installIosSavedForeverBadge: 'تبقى للأبد لين تحذفها',
    motionEnableBtn: 'تفعيل الحركة',
    motionOnLabel: 'الحركة مفعّلة',
    motionOffLabel: 'الحركة متوقفة',
    motionReducedLabel: 'تقليل الحركة',
    motionDeniedToast: 'تم رفض إذن الحركة. يبقى تأثير المؤشر متاحاً على الحاسوب.',
    motionEnabledToast: 'تم تفعيل حركة الجيروسكوب ثلاثية الأبعاد',
  },
};

export function createEmptyCard(): BusinessCardData {
  return {
    id: generatePassId(),
    fullName: '',
    jobTitle: '',
    companyName: '',
    phone: '',
    email: '',
    bio: '',
    photoDataUrl: '',
    logoDataUrl: '',
    avatarShape: 'circle',
    theme: 'classic-dark',
    socials: {
      linkedin: '',
      x: '',
      instagram: '',
      whatsapp: '',
      website: '',
    },
    updatedAt: Date.now(),
  };
}

export function createSampleCard(lang: Language): BusinessCardData {
  if (lang === 'ar') {
    return {
      id: generatePassId(),
      fullName: 'طارق المنصور',
      jobTitle: 'الشريك الإداري — استشارات رأس المال',
      companyName: 'ميريديان بارتنرز',
      phone: '+966 50 482 1900',
      email: 'tariq@meridianpartners.co',
      bio: 'تقديم الاستشارات الاستثمارية والصفقات الاستراتيجية للمؤسسات في الرياض ودبي.',
      photoDataUrl: '',
      logoDataUrl: '',
      avatarShape: 'circle',
      theme: 'classic-dark',
      socials: {
        linkedin: 'https://linkedin.com/in/tariqalmansoor',
        x: 'https://x.com/tariqmansoor',
        instagram: '',
        whatsapp: '+966504821900',
        website: 'https://meridianpartners.co',
      },
      updatedAt: Date.now(),
    };
  }

  return {
    id: generatePassId(),
    fullName: 'Tariq Al-Mansoor',
    jobTitle: 'Managing Partner, Capital Advisory',
    companyName: 'Meridian Partners',
    phone: '+971 50 482 1900',
    email: 'tariq@meridianpartners.co',
    bio: 'Advising growth-stage founders and institutional desks across Dubai, Riyadh, and London.',
    photoDataUrl: '',
    logoDataUrl: '',
    avatarShape: 'circle',
    theme: 'classic-dark',
    socials: {
      linkedin: 'https://linkedin.com/in/tariqalmansoor',
      x: 'https://x.com/tariqmansoor',
      instagram: '',
      whatsapp: '+971504821900',
      website: 'https://meridianpartners.co',
    },
    updatedAt: Date.now(),
  };
}

export function generatePassId(): string {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let out = 'MG-';
  for (let i = 0; i < 6; i += 1) {
    out += chars[Math.floor(Math.random() * chars.length)];
  }
  return out;
}
