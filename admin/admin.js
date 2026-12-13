// Admin console (admin/index.html): licenses, orders, site visits, app usage.
// ── Config (public by design: anon key + EmailJS public key; the signing key lives only in the edge function) ──
const SUPABASE_URL  = 'https://emopxwgbxwibchyiklpw.supabase.co';
const SUPABASE_ANON = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImVtb3B4d2dieHdpYmNoeWlrbHB3Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3Nzk4MzA2NzIsImV4cCI6MjA5NTQwNjY3Mn0.NewSLFAHdKLk9p-leBVeRsOgP6LAWZao5aaurbm1JK8';
const SIGN_FN_URL   = `${SUPABASE_URL}/functions/v1/sign-license`;
const EMAILJS_PUBLIC_KEY  = 'PsBN-s2Sg1F_VRHhI';
const EMAILJS_SERVICE_ID  = 'service_pkl4dei';
const EMAILJS_TEMPLATE_ID = 'template_xa0iwzp';
// Same public key the desktop app ships in nr-public.js (verify-only).
const NR_PUBLIC_SPKI_B64 = 'MCowBQYDK2VwAyEANg7Cp6YWovMoHzJS9tq4Ft8TQmuBXjiBAHb1CYNPpq4=';
// Must match license.js ALL_FEATURES (mode grants kept so old tokens still verify).
const ALL_FEATURES = ['competition', 'analyze', 'legacy', 'minimal', 'multiview'];

// ── i18n ──
const I18N = {
  mn: {
    console: 'License Console', loginTitle: 'Нэвтрэх', loginSub: 'Зөвхөн NeuroReplay-н ажилтнуудад.', email: 'И-мэйл', password: 'Нууц үг',
    loginBtn: 'Нэвтрэх', loggingIn: 'Нэвтэрч байна…', logout: 'Гарах',
    errFillLoginFields: 'И-мэйл болон нууц үгээ оруулна уу.', errBadLogin: 'И-мэйл эсвэл нууц үг буруу.', errReLogin: 'Session дууссан — дахин нэвтэрнэ үү.',
    navIssue: 'Шинэ лиценз', navHistory: 'Түүх', navOrders: 'Захиалга', navVerify: 'Шалгах',
    issueTitle: 'Шинэ лиценз', issueSub: 'Төрлөө сонгоод мэдээллээ бөглөнө. Гарын үсгийг сервер дээр зурна.',
    kindLic: '.lic файл — тэмцээн', kindLicSub: 'Ямар ч компьютер дээр ажиллана. Огноогоор хязгаарлагдана.',
    kindKey: 'License Key — нэг компьютер', kindKeySub: 'Хэрэглэгчийн Machine ID-д холбогдоно.',
    secWhat: 'Юунд', secWhen: 'Хугацаа', secRights: 'Эрх', secWho: 'Хэнд',
    eventName: 'Тэмцээний нэр', eventNamePh: 'Улсын аварга шалгаруулах тэмцээн 2026',
    machineId: 'Machine ID', machineIdHint: '— апп-ын лицензийн цонхонд харагдана',
    hwidOk: '✓ Зөв формат', hwidLeft: n => `${n} тэмдэгт дутуу`, hwidKnown: (org) => `Өмнө нь лиценз авсан: ${org}`,
    startDate: 'Эхлэх огноо', endDate: 'Дуусах огноо',
    dDay: n => `${n} өдөр`, dYear: '1 жил', dMonth: n => `${n} сар`,
    durHint: (n, s, e) => `<b>${n} өдөр</b> хүчинтэй — ${s} 00:00-аас ${e} 23:59 хүртэл (хэрэглэгчийн компьютерийн цагаар).`,
    startPast: 'Эхлэх огноо өнгөрсөн байна — зөв эсэхийг шалгана уу.',
    featComp: 'Live, replay, бичлэг, TAG — үндсэн эрх', featAnalyze: 'Шинжилгээ, зураглал, харьцуулалт',
    maxCams: 'Камерын дээд тоо', unlimited: 'Хязгааргүй',
    org: 'Байгууллага / Клуб', orgPh: 'Байгууллагын нэр', phone: 'Утас', notes: 'Тэмдэглэл', notesPh: 'Нэмэлт мэдээлэл…',
    paid: 'Төлбөр төлсөн', paidSub: 'Төлсөн бол байгууллага, утас, и-мэйл заавал.',
    period: 'Хугацаа', rights: 'Эрх', cameras: 'Камер', draft: 'Ноорог', signed: 'Гарын үсэгтэй',
    eventPh: 'Тэмцээний нэр…', hwidPh: 'Machine ID…', daysLbl: 'өдөр хүчинтэй',
    genLic: '.lic файл үүсгэх', genKey: 'License Key үүсгэх', generating: 'Гарын үсэг зурж байна…',
    dlLic: '.lic файл татах', copyKey: 'Key хуулах', copySubject: 'Subject хуулах', copyBody: 'Имэйл текст хуулах',
    sendEmail: 'Имэйлээр илгээх', newOne: 'Шинэ лиценз',
    errNeedEventName: 'Тэмцээний нэр оруулна уу.', errNeedDates: 'Огноо оруулна уу.', errBadEndDate: 'Дуусах огноо эхлэхээс өмнө байна.',
    errNeedOrg: 'Төлсөн лицензэд байгууллагын нэр заавал.', errNeedPhone: 'Төлсөн лицензэд утас заавал.', errNeedEmail: 'Төлсөн лицензэд и-мэйл заавал.',
    errNeedHwid: 'Machine ID 16 тэмдэгт (0-9, A-F) байх ёстой.', errPrefix: 'Алдаа: ',
    copied: 'Хуулагдлаа', emailCopied: 'Имэйлийн текст clipboard-д хуулагдлаа', keyCopied: 'Key clipboard-д хуулагдлаа',
    toastHistSaveFail: 'Түүхэнд хадгалж чадсангүй', toastEmailSent: 'Имэйл илгээгдлээ → ', toastEmailFail: 'Имэйл илгээхэд алдаа гарлаа',
    histSub: 'Гаргасан бүх лиценз. .lic-ийг дахин татаж, key-г хуулж болно.', searchPh: 'Нэр, байгууллага, утас, Machine ID…',
    fAll: 'Бүгд', fActive: 'Хүчинтэй', fExpired: 'Дууссан', fUnpaid: 'Төлөөгүй',
    stTotal: 'Нийт', stActive: 'Хүчинтэй', stSoon: '7 хоногт дуусна', stUnpaid: 'Төлөөгүй',
    sActive: 'Хүчинтэй', sSoon: n => `${n} хоног үлдсэн`, sExpired: 'Дууссан', sFuture: 'Эхлээгүй',
    paidLabel: 'Төлсөн', unpaidLabel: 'Төлөөгүй', togglePaid: 'Төлбөрийн төлөв солих',
    histEmpty: 'Лиценз олдсонгүй.', noToken: 'Энэ .lic-ийн файл хадгалагдаагүй (хуучин бичлэг).',
    deleteN: n => `${n} устгах`, confirmDeleteN: n => `${n} лицензийн түүхийг устгах уу? (Лиценз өөрөө хүчинтэй хэвээр үлдэнэ.)`,
    confirmDelete1: 'Энэ түүхийг устгах уу? (Лиценз өөрөө хүчинтэй хэвээр үлдэнэ.)',
    toastDeleteFail: 'Устгаж чадсангүй', toastDeleted: 'Устгалаа', toastUpdateFail: 'Шинэчилж чадсангүй',
    purge: 'Хугацаа дууссан, төлөөгүйг цэвэрлэх', confirmPurge: n => `Хугацаа нь дууссан, төлөөгүй ${n} бичлэг устгах уу?`, purgeNone: 'Цэвэрлэх зүйл алга.',
    ordersTitle: 'Захиалга / Demo хүсэлт', ordersSub: 'Сайтаас ирсэн хүсэлтүүд. "Лиценз гаргах" дарахад маягт автоматаар бөглөгдөнө.',
    refresh: 'Шинэчлэх', ordersLoading: 'Ачаалж байна…', ordersEmpty: 'Захиалга алга.', ordersLoadFail: 'Уншиж чадсангүй: ',
    ordersNoTable: 'Хүснэгт үүсгээгүй бол admin/supabase/demo_requests.sql-ийг Supabase дээр ажиллуулна уу.',
    navVisits: 'Зочид', visTitle: 'Сайтын зочид',
    navApp: 'Програм', appTitle: 'Програмын хэрэглээ',
    appSub: 'Ямар лицензээр хэдэн компьютер дээр, хаана, хэр удаан, юунд ашиглаж байна. Програм интернеттэй үедээ нэргүй мэдээлэл илгээнэ (v1.1.2+).',
    rAll: 'Бүгд', aDevices: 'Компьютер', aRuns: 'Ажиллуулсан удаа', aUptime: 'Нийт ашигласан хугацаа', aRecTime: 'Бичсэн хугацаа (камер × цаг)', aReplays: 'Replay',
    aNote: 'Компьютер = Machine ID (license цонхонд харагддаг). Байршил нь IP хаягаас тооцсон ойролцоо хот — IP өөрөө хадгалагдахгүй. Интернетгүй үеийн ашиглалт дараа нь интернет орохоор ирнэ.',
    aEmpty: 'Энэ хугацаанд мэдээлэл алга. Хэрэглэгчид v1.1.2 болон түүнээс хойших хувилбар суулгасны дараа энд гарч эхэлнэ.',
    aNoTable: 'Хүснэгт үүсгээгүй бол admin/supabase/app_sessions.sql-ийг Supabase → SQL Editor дээр нэг удаа ажиллуулна уу.',
    aByLicense: 'Лиценз тус бүрээр', aByDevice: 'Компьютер тус бүрээр', aDevShort: 'компьютер', aRunsShort: 'удаа', aUsedShort: 'ашигласан', aRecShort: 'бичсэн',
    aNoLic: 'Лицензгүй / demo', aVersions: 'Хувилбар (компьютерээр)', aColStart: 'Эхэлсэн', aColWhere: 'Хаана', aColUsed: 'Ажилласан', aColRec: 'Бичсэн',
    aColOther: 'Бусад', aPlayer: 'тоглуулагч', aMonitor: 'гадаад дэлгэц', aLicInst: 'лиценз суулгасан', aOpen: 'Мэдээлэл ирсээр байна (хаагдаагүй эсвэл интернет тасарсан)',
    aLicType: 'Лицензийн төрөл', aLicDates: 'Хугацаа', aMulti: 'олон компьютер дээр ашиглагдсан', aPlaces: 'Байршил', aDevicesOfLic: 'Энэ лицензтэй компьютерууд',
    aRunsList: 'Ажиллуулсан бүх удаа', aLast: 'сүүлд', aDevice: 'Компьютер', aLicenses: 'Лиценз', aVersion: 'Хувилбар', aTz: 'Цагийн бүс / хэл',
    vDetails: 'Дэлгэрэнгүй', vSession: 'Зочлолтын дэлгэрэнгүй', vWhen: 'Хугацаа', vTotal: 'Нийт байсан', vPlace: 'Байршил', vFrom: 'Хаанаас орж ирсэн',
    vRefUrl: 'Ирсэн холбоос', vCampaign: 'Кампанит ажил (UTM)', vDevice: 'Төхөөрөмж', vScreen: 'Дэлгэцийн хэмжээ', vLang: 'Сайтын хэл', vVisitor: 'Зочин',
    vVisitorN: n => n > 1 ? `Эргэж ирсэн — энэ хугацаанд ${n} удаа зочилсон` : 'Энэ хугацаанд анх удаа зочилсон',
    vPagesSeen: 'Үзсэн хуудсууд (дарааллаар)', vColTime: 'Цаг', vColPage: 'Хуудас / URL', vColStay: 'Байсан', vColScroll: 'Гүйлгэсэн',
    visSub: 'Хэн, хаанаас орж ирж, юу үзэж, хэр удсан. Нэргүй статистик — IP хаяг, нэр хадгалахгүй.',
    rToday: 'Өнөөдөр', r7: '7 хоног', r30: '30 хоног', r90: '90 хоног',
    vVisitors: 'Зочид (хүн)', vSessions: 'Зочлолт', vViews: 'Хуудас үзэлт', vAvg: 'Дундаж хугацаа / зочлолт', vNow: 'Яг одоо сайт дээр',
    vBounce: n => `${n}% нь нэг хуудас үзээд гарсан`,
    vDaily: 'Өдөр бүрийн зочид', vHourly: 'Өнөөдөр цаг бүрээр (хуудас үзэлт)',
    vSources: 'Хаанаас орж ирсэн', vCountries: 'Улс', vCities: 'Хот', vPages: 'Үзсэн хуудас (үзэлт · дундаж хугацаа)',
    vDevices: 'Төхөөрөмж', vBrowsers: 'Браузер', vOs: 'Үйлдлийн систем', vLangs: 'Сайтын хэл',
    vDownloads: 'Програм татсан', dTitle: 'Програм татсан (installer)', dPlatform: 'Ямар installer', dCountries: 'Татсан улс', dCities: 'Татсан хот',
    dSources: 'Татсан хүмүүс хаанаас ирсэн', dRecent: 'Сүүлийн татан авалтууд', dEmpty: 'Энэ хугацаанд хэн ч татаагүй.',
    dPeople: n => `${n} өөр хүн татсан (нэг хүн хэд дарсан ч нэг гэж тоолно).`,
    dFailedN: n => `${n} удаа татах гэж оролдоод амжилтгүй болсон (installer байхгүй эсвэл GitHub алдаа).`,
    dNoTable: 'Татан авалтын хүснэгт үүсээгүй байна — admin/supabase/site_downloads.sql-ийг Supabase → SQL Editor дээр нэг удаа ажиллуулна уу.',
    dInSession: 'Энэ зочлолтоор татсан', dFailed: 'амжилтгүй', dNoVisit: 'Зочлолт олдсонгүй', dOnPage: 'Татсан хуудас',
    vRecent: 'Сүүлийн зочлолтууд', vDirect: 'Шууд (хаяг бичиж / bookmark)', vUnknown: 'Тодорхойгүй',
    vEmpty: 'Энэ хугацаанд зочин алга. Сайт дээр track.js ажиллаж эхэлсний дараах зочлолтууд энд гарна.',
    vNoTable: 'Хүснэгт үүсгээгүй бол admin/supabase/site_visits.sql-ийг Supabase → SQL Editor дээр нэг удаа ажиллуулна уу.',
    vLoading: 'Ачаалж байна…', vLoadFail: 'Ачаалж чадсангүй: ',
    vNoTrack: 'Админ нэвтэрсэн энэ browser-ийн зочлолт тоологдохгүй. Хугацаа = хуудас дэлгэцэн дээр нээлттэй байсан хугацаа.',
    vPagesN: n => `${n} хуудас`, desktop: 'Компьютер', mobile: 'Утас', tablet: 'Таблет', vTrunc: n => `Зөвхөн сүүлийн ${n} үзэлтийг тооцов.`,
    stNew: 'Шинэ', stContacted: 'Холбогдсон', stDone: 'Дууссан', orderIssue: 'Лиценз гаргах', orderDelete: 'Устгах', orderConfirmDelete: 'Дахин дарж баталгаажуул',
    orderNoDeletePerm: 'Устгах эрх алга — delete SQL-ээ Supabase дээр ажиллуулна уу', prefilled: 'Захиалгын мэдээллээр бөглөлөө',
    verifyTitle: 'Лиценз шалгах', verifySub: 'Хэрэглэгч "ажиллахгүй байна" гэвэл .lic эсвэл key-г энд шалгана. Апп-тай яг ижил public key-ээр баталгаажуулна.',
    dropLic: '.lic файлаа энд чирж оруул эсвэл дарж сонго', orPaste: 'эсвэл доор token / key-г буулга', vHwidHint: '— зөвхөн License Key шалгахад',
    vOk: 'Гарын үсэг зөв — хүчинтэй лиценз', vExpired: e => `Гарын үсэг зөв, гэхдээ ${e}-нд дууссан`, vFuture: s => `Гарын үсэг зөв, ${s}-нээс эхэлнэ`,
    vBad: 'Гарын үсэг таарахгүй — хуурамч, засварласан эсвэл өөр түлхүүрээр үүссэн', vParse: 'Token уншигдахгүй байна (буруу хуулсан байж магадгүй)',
    vNeedHwid: 'License Key байна — Machine ID оруулбал баталгаажуулна', vWrongHwid: 'Энэ Machine ID-д тохирохгүй (өөр компьютерийн key)',
    vNoCrypto: 'Энэ browser Ed25519 дэмжихгүй — Chrome/Edge/Safari-ийн шинэ хувилбар ашиглана уу',
    vType: 'Төрөл', vEvent: 'Тэмцээн', vIssued: 'Гаргасан', vFromHist: 'Түүхээс Machine ID олдлоо',
    emailSubject: (org, event) => `NeuroReplay License - ${org || event}`,
    emailBody: ({ org, phone, start, end }) => `Сайн байна уу,

Таны NeuroReplay license амжилттай үүсгэгдэж, ашиглахад бэлэн боллоо.

License мэдээлэл:
Байгууллага: ${org || '—'}
Утас: ${phone || '—'}
Хүчинтэй хугацаа: ${start} → ${end}

📎 Хавсаргасан .lic файлыг татан авч системдээ импортлон (import) идэвхжүүлнэ үү.

⚠️ Энэхүү license нь зөвхөн дээрх хугацаанд хүчинтэй болохыг анхаарна уу.

License идэвхжүүлэх явцад асуудал гарвал бидэнтэй холбогдоорой.

Баярлалаа.

Хүндэтгэсэн,
Идэрбат Мягмардорж
Founder & Creator, NeuroReplay`,
  },
  en: {
    console: 'License Console', loginTitle: 'Log in', loginSub: 'NeuroReplay staff only.', email: 'Email', password: 'Password',
    loginBtn: 'Log in', loggingIn: 'Logging in…', logout: 'Log out',
    errFillLoginFields: 'Enter your email and password.', errBadLogin: 'Invalid email or password.', errReLogin: 'Session expired — please log in again.',
    navIssue: 'New license', navHistory: 'History', navOrders: 'Orders', navVerify: 'Verify',
    issueTitle: 'New license', issueSub: 'Pick a type and fill in the details. Signing happens on the server.',
    kindLic: '.lic file — event', kindLicSub: 'Works on any computer. Limited by dates.',
    kindKey: 'License Key — one computer', kindKeySub: 'Bound to the customer\'s Machine ID.',
    secWhat: 'What', secWhen: 'When', secRights: 'Rights', secWho: 'Who',
    eventName: 'Event name', eventNamePh: 'National Championship 2026',
    machineId: 'Machine ID', machineIdHint: '— shown in the app\'s license window',
    hwidOk: '✓ Valid format', hwidLeft: n => `${n} characters missing`, hwidKnown: (org) => `Licensed before: ${org}`,
    startDate: 'Start date', endDate: 'End date',
    dDay: n => `${n} day${n > 1 ? 's' : ''}`, dYear: '1 year', dMonth: n => `${n} mo`,
    durHint: (n, s, e) => `Valid for <b>${n} day${n > 1 ? 's' : ''}</b> — ${s} 00:00 to ${e} 23:59 (customer's local time).`,
    startPast: 'Start date is in the past — double-check.',
    featComp: 'Live, replay, recording, TAG — base rights', featAnalyze: 'Analysis, drawing, comparison',
    maxCams: 'Max cameras', unlimited: 'Unlimited',
    org: 'Organization / Club', orgPh: 'Organization name', phone: 'Phone', notes: 'Notes', notesPh: 'Additional info…',
    paid: 'Payment received', paidSub: 'Paid licenses require organization, phone and email.',
    period: 'Period', rights: 'Rights', cameras: 'Cameras', draft: 'Draft', signed: 'Signed',
    eventPh: 'Event name…', hwidPh: 'Machine ID…', daysLbl: 'days valid',
    genLic: 'Generate .lic file', genKey: 'Generate License Key', generating: 'Signing…',
    dlLic: 'Download .lic file', copyKey: 'Copy key', copySubject: 'Copy subject', copyBody: 'Copy email text',
    sendEmail: 'Send by email', newOne: 'New license',
    errNeedEventName: 'Enter the event name.', errNeedDates: 'Enter the dates.', errBadEndDate: 'End date is before the start date.',
    errNeedOrg: 'Paid licenses need an organization.', errNeedPhone: 'Paid licenses need a phone.', errNeedEmail: 'Paid licenses need an email.',
    errNeedHwid: 'Machine ID must be 16 characters (0-9, A-F).', errPrefix: 'Error: ',
    copied: 'Copied', emailCopied: 'Email text copied to clipboard', keyCopied: 'Key copied to clipboard',
    toastHistSaveFail: 'Failed to save history', toastEmailSent: 'Email sent → ', toastEmailFail: 'Failed to send email',
    histSub: 'Every license issued. Re-download a .lic or copy a key.', searchPh: 'Name, organization, phone, Machine ID…',
    fAll: 'All', fActive: 'Active', fExpired: 'Expired', fUnpaid: 'Unpaid',
    stTotal: 'Total', stActive: 'Active', stSoon: 'Expire within 7 days', stUnpaid: 'Unpaid',
    sActive: 'Active', sSoon: n => `${n} day${n > 1 ? 's' : ''} left`, sExpired: 'Expired', sFuture: 'Not started',
    paidLabel: 'Paid', unpaidLabel: 'Unpaid', togglePaid: 'Toggle payment status',
    histEmpty: 'No licenses found.', noToken: 'This .lic file was not stored (older entry).',
    deleteN: n => `Delete ${n}`, confirmDeleteN: n => `Delete ${n} history entries? (The licenses themselves stay valid.)`,
    confirmDelete1: 'Delete this history entry? (The license itself stays valid.)',
    toastDeleteFail: 'Failed to delete', toastDeleted: 'Deleted', toastUpdateFail: 'Failed to update',
    purge: 'Clean up expired unpaid entries', confirmPurge: n => `Delete ${n} expired unpaid entries?`, purgeNone: 'Nothing to clean up.',
    ordersTitle: 'Demo / order requests', ordersSub: 'Requests from the website. "Issue license" pre-fills the form.',
    refresh: 'Refresh', ordersLoading: 'Loading…', ordersEmpty: 'No orders.', ordersLoadFail: 'Could not load: ',
    ordersNoTable: 'If the table does not exist yet, run admin/supabase/demo_requests.sql in Supabase.',
    navVisits: 'Visitors', visTitle: 'Website visitors',
    navApp: 'App', appTitle: 'App usage',
    appSub: 'Which license is used on how many computers, where, how long and for what. The app sends anonymous data when it is online (v1.1.2+).',
    rAll: 'All', aDevices: 'Computers', aRuns: 'App launches', aUptime: 'Total time in use', aRecTime: 'Recorded (camera × hours)', aReplays: 'Replays',
    aNote: 'Computer = Machine ID (shown in the license window). Location is the approximate city from the IP address — the IP itself is not stored. Offline use arrives later, once the computer is online.',
    aEmpty: 'No data in this period. It starts appearing once customers install v1.1.2 or later.',
    aNoTable: 'If the table does not exist yet, run admin/supabase/app_sessions.sql once in Supabase → SQL Editor.',
    aByLicense: 'By license', aByDevice: 'By computer', aDevShort: 'computers', aRunsShort: 'launches', aUsedShort: 'in use', aRecShort: 'recorded',
    aNoLic: 'No license / demo', aVersions: 'Versions (by computer)', aColStart: 'Started', aColWhere: 'Where', aColUsed: 'Ran for', aColRec: 'Recorded',
    aColOther: 'Other', aPlayer: 'player', aMonitor: 'ext. monitor', aLicInst: 'license installed', aOpen: 'Still reporting (running, or went offline)',
    aLicType: 'License type', aLicDates: 'Valid', aMulti: 'used on several computers', aPlaces: 'Locations', aDevicesOfLic: 'Computers with this license',
    aRunsList: 'Every launch', aLast: 'last', aDevice: 'Computer', aLicenses: 'License', aVersion: 'Version', aTz: 'Time zone / locale',
    vDetails: 'Details', vSession: 'Visit details', vWhen: 'Time', vTotal: 'Total time', vPlace: 'Location', vFrom: 'Came from',
    vRefUrl: 'Referring link', vCampaign: 'Campaign (UTM)', vDevice: 'Device', vScreen: 'Screen size', vLang: 'Site language', vVisitor: 'Visitor',
    vVisitorN: n => n > 1 ? `Returning — ${n} visits in this period` : 'First visit in this period',
    vPagesSeen: 'Pages viewed (in order)', vColTime: 'Time', vColPage: 'Page / URL', vColStay: 'Stayed', vColScroll: 'Scrolled',
    visSub: 'Who came, from where, what they viewed and for how long. Anonymous — no IP addresses or names are stored.',
    rToday: 'Today', r7: '7 days', r30: '30 days', r90: '90 days',
    vVisitors: 'Visitors (people)', vSessions: 'Visits', vViews: 'Page views', vAvg: 'Avg. time / visit', vNow: 'On the site now',
    vBounce: n => `${n}% left after one page`,
    vDaily: 'Visitors per day', vHourly: 'Today by hour (page views)',
    vSources: 'Where they came from', vCountries: 'Countries', vCities: 'Cities', vPages: 'Pages (views · avg. time)',
    vDevices: 'Devices', vBrowsers: 'Browsers', vOs: 'Operating systems', vLangs: 'Site language',
    vDownloads: 'Downloads', dTitle: 'Installer downloads', dPlatform: 'Installer', dCountries: 'Download countries', dCities: 'Download cities',
    dSources: 'Where downloaders came from', dRecent: 'Recent downloads', dEmpty: 'No downloads in this period.',
    dPeople: n => `${n} different ${n === 1 ? 'person' : 'people'} downloaded (repeated clicks by one person count once).`,
    dFailedN: n => `${n} download attempt${n === 1 ? '' : 's'} failed (installer missing or GitHub error).`,
    dNoTable: 'The downloads table does not exist yet — run admin/supabase/site_downloads.sql once in Supabase → SQL Editor.',
    dInSession: 'Downloaded during this visit', dFailed: 'failed', dNoVisit: 'Visit not found', dOnPage: 'From page',
    vRecent: 'Recent visits', vDirect: 'Direct (typed / bookmark)', vUnknown: 'Unknown',
    vEmpty: 'No visits in this period. Visits appear here once track.js is live on the site.',
    vNoTable: 'If the table does not exist yet, run admin/supabase/site_visits.sql once in Supabase → SQL Editor.',
    vLoading: 'Loading…', vLoadFail: 'Could not load: ',
    vNoTrack: 'Visits from this browser (where you are logged in as admin) are not counted. Time = how long the page was open on screen.',
    vPagesN: n => `${n} page${n === 1 ? '' : 's'}`, desktop: 'Desktop', mobile: 'Phone', tablet: 'Tablet', vTrunc: n => `Only the latest ${n} page views were counted.`,
    stNew: 'New', stContacted: 'Contacted', stDone: 'Done', orderIssue: 'Issue license', orderDelete: 'Delete', orderConfirmDelete: 'Click again to confirm',
    orderNoDeletePerm: 'No delete permission — run the delete SQL in Supabase', prefilled: 'Form pre-filled from the order',
    verifyTitle: 'Verify a license', verifySub: 'When a customer says it "doesn\'t work", check the .lic or key here — same public key as the app.',
    dropLic: 'Drop a .lic file here or click to choose', orPaste: 'or paste a token / key below', vHwidHint: '— only for License Keys',
    vOk: 'Signature valid — active license', vExpired: e => `Signature valid, but expired on ${e}`, vFuture: s => `Signature valid, starts on ${s}`,
    vBad: 'Signature does not match — forged, edited, or signed with another key', vParse: 'Token cannot be read (probably copied incompletely)',
    vNeedHwid: 'This is a License Key — enter the Machine ID to verify', vWrongHwid: 'Does not match this Machine ID (key for another computer)',
    vNoCrypto: 'This browser lacks Ed25519 — use a recent Chrome/Edge/Safari',
    vType: 'Type', vEvent: 'Event', vIssued: 'Issued', vFromHist: 'Machine ID found in history',
    emailSubject: (org, event) => `NeuroReplay License - ${org || event}`,
    emailBody: ({ org, phone, start, end }) => `Hello,

Your NeuroReplay license has been successfully generated and is ready to use.

License details:
Organization: ${org || '—'}
Phone: ${phone || '—'}
Valid period: ${start} → ${end}

📎 Please download the attached .lic file and import it into the system to activate it.

⚠️ Please note this license is valid only for the period stated above.

If you run into any issues activating the license, please contact us.

Thank you.

Regards,
Iderbat Myagmardorj
Founder & Creator, NeuroReplay`,
  },
};

let lang = localStorage.getItem('nr_lang') === 'en' ? 'en' : 'mn';
const t = (k, ...a) => { const v = (I18N[lang] && I18N[lang][k]) ?? I18N.mn[k] ?? k; return typeof v === 'function' ? v(...a) : v; };
const $ = id => document.getElementById(id);
const esc = v => (v == null ? '' : String(v)).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const icon = n => `<svg class="i"><use href="#i-${n}"/></svg>`;

function applyLang() {
  document.documentElement.lang = lang;
  document.querySelectorAll('[data-i18n]').forEach(el => { el.textContent = t(el.dataset.i18n); });
  document.querySelectorAll('[data-i18n-ph]').forEach(el => { el.placeholder = t(el.dataset.i18nPh); });
  document.querySelectorAll('[data-langseg] button').forEach(b => b.classList.toggle('on', b.dataset.l === lang));
  dpRefreshAll();
  if (currentUser) { renderChips(); renderPreview(); renderHist(); renderOrders(); renderFilters(); renderVisits(); renderApp(); if (issued) renderResult(); }
}
document.querySelectorAll('[data-langseg] button').forEach(b => b.addEventListener('click', () => { lang = b.dataset.l; localStorage.setItem('nr_lang', lang); applyLang(); }));

// ── Dates (local calendar — toISOString() is UTC and gives the wrong day before 08:00 in UB) ──
const ymd = d => d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
const today = () => ymd(new Date());
const parseYmd = s => { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d); };
const addDays = (s, n) => { const d = parseYmd(s); d.setDate(d.getDate() + n); return ymd(d); };
const daysBetween = (a, b) => Math.round((parseYmd(b) - parseYmd(a)) / 864e5);
const isYmd = s => { if (!/^\d{4}-\d{2}-\d{2}$/.test(s || '')) return false; const d = parseYmd(s); return ymd(d) === s; };

// ── Date picker (custom; replaces the native <input type=date> popup) ──
// The trigger is a <button> whose .value is overridden, so existing code (el.value = …, readForm) keeps working.
const DP_TXT = {
  mn: { m: ['1-р сар','2-р сар','3-р сар','4-р сар','5-р сар','6-р сар','7-р сар','8-р сар','9-р сар','10-р сар','11-р сар','12-р сар'],
        wd: ['Да','Мя','Лх','Пү','Ба','Бя','Ня'], wdl: ['Ням','Даваа','Мягмар','Лхагва','Пүрэв','Баасан','Бямба'],
        today: 'Өнөөдөр', pick: 'Огноо сонгох', prev: 'Өмнөх сар', next: 'Дараах сар' },
  en: { m: ['January','February','March','April','May','June','July','August','September','October','November','December'],
        wd: ['Mo','Tu','We','Th','Fr','Sa','Su'], wdl: ['Sun','Mon','Tue','Wed','Thu','Fri','Sat'],
        today: 'Today', pick: 'Pick a date', prev: 'Previous month', next: 'Next month' },
};
const DP_ICON = '<svg class="i" viewBox="0 0 24 24"><rect x="3" y="5" width="18" height="16" rx="2"/><path d="M16 3v4M8 3v4M3 11h18"/></svg>';
var dpEls = [...document.querySelectorAll('.dp')], dpPop = null, dpOwner = null, dpView = null, dpKb = null;
function dpRender(el) {
  const v = el.dataset.v || '', L = DP_TXT[lang];
  if (!isYmd(v)) { el.innerHTML = `<span class="dp-v ph">${L.pick}</span>${DP_ICON}`; return; }
  const d = parseYmd(v);
  const main = lang === 'en' ? `${L.m[d.getMonth()].slice(0, 3)} ${d.getDate()}, ${d.getFullYear()}` : v.replace(/-/g, '.');
  el.innerHTML = `<span class="dp-v">${main}<small>${L.wdl[d.getDay()]}</small></span>${DP_ICON}`;
}
function dpRefreshAll() { (dpEls || []).forEach(dpRender); if (dpPop) dpDraw(); }
dpEls.forEach(el => {
  Object.defineProperty(el, 'value', { get: () => el.dataset.v || '', set: v => { el.dataset.v = v || ''; dpRender(el); if (dpPop) dpDraw(); } });
  el.setAttribute('aria-expanded', 'false');
  dpRender(el);
  el.addEventListener('click', () => dpOwner === el ? dpClose() : dpOpen(el));
  el.addEventListener('keydown', e => { if (e.key === 'ArrowDown' && !dpPop) { e.preventDefault(); dpOpen(el); } });
});
function dpOpen(el) {
  dpClose();
  dpOwner = el; el.classList.add('open'); el.setAttribute('aria-expanded', 'true');
  const min = el.dataset.min && $(el.dataset.min).value;
  const base = isYmd(el.value) ? el.value : isYmd(min) ? min : today();
  dpKb = base; const b = parseYmd(base); dpView = new Date(b.getFullYear(), b.getMonth(), 1);
  dpPop = document.createElement('div'); dpPop.className = 'dp-pop'; dpPop.setAttribute('role', 'dialog');
  document.body.appendChild(dpPop);
  dpPop.addEventListener('mousedown', e => e.preventDefault()); // keep focus on the trigger
  dpPop.addEventListener('click', e => {
    const n = e.target.closest('[data-nav]'); if (n) { dpView.setMonth(dpView.getMonth() + +n.dataset.nav); dpDraw(); return; }
    if (e.target.closest('[data-today]')) return dpPick(today());
    const d = e.target.closest('[data-d]'); if (d && !d.disabled) dpPick(d.dataset.d);
  });
  dpDraw(); dpPlace();
}
function dpClose() {
  if (!dpPop) return;
  dpPop.remove(); dpPop = null;
  dpOwner.classList.remove('open'); dpOwner.setAttribute('aria-expanded', 'false'); dpOwner = null;
}
function dpPick(v) {
  const el = dpOwner, min = el.dataset.min && $(el.dataset.min).value;
  if (isYmd(min) && v < min) return;
  dpClose();
  el.value = v; el.classList.remove('err'); el.focus();
  el.dispatchEvent(new Event('change', { bubbles: true }));
}
function dpPlace() {
  if (!dpPop) return;
  const r = dpOwner.getBoundingClientRect(), h = dpPop.offsetHeight, w = dpPop.offsetWidth;
  const top = r.bottom + 6 + h > innerHeight && r.top - 6 - h > 0 ? r.top - 6 - h : r.bottom + 6;
  dpPop.style.top = top + 'px';
  dpPop.style.left = Math.max(8, Math.min(r.left, innerWidth - w - 8)) + 'px';
}
function dpDraw() {
  const L = DP_TXT[lang], y = dpView.getFullYear(), m = dpView.getMonth();
  const s = $('fStart').value, e = $('fEnd').value, hasR = isYmd(s) && isYmd(e) && s <= e;
  const min = dpOwner.dataset.min && $(dpOwner.dataset.min).value, td = today(), sel = dpOwner.value;
  const lead = (new Date(y, m, 1).getDay() + 6) % 7; // Monday-first
  let cells = '';
  for (let i = 0; i < 42; i++) {
    const v = ymd(new Date(y, m, 1 - lead + i)), c = ['dp-d'];
    if (+v.slice(5, 7) - 1 !== m) c.push('out');
    if (v === td) c.push('td');
    if (hasR && v >= s && v <= e) { c.push('rng'); if (v === s) c.push('rs'); if (v === e) c.push('re'); }
    if (v === sel) c.push('sel');
    if (v === dpKb) c.push('kb');
    const dis = isYmd(min) && v < min;
    cells += `<button type="button" class="${c.join(' ')}" data-d="${v}"${dis ? ' disabled' : ''} tabindex="-1">${+v.slice(8)}</button>`;
  }
  dpPop.innerHTML = `<div class="dp-hd">
      <button type="button" class="dp-nav" data-nav="-1" aria-label="${L.prev}" tabindex="-1"><svg class="i" viewBox="0 0 24 24"><path d="M15 18l-6-6 6-6"/></svg></button>
      <b>${lang === 'en' ? L.m[m] + ' ' + y : y + ' · ' + L.m[m]}</b>
      <button type="button" class="dp-nav" data-nav="1" aria-label="${L.next}" tabindex="-1"><svg class="i" viewBox="0 0 24 24"><path d="M9 18l6-6-6-6"/></svg></button>
    </div>
    <div class="dp-grid">${L.wd.map(w => `<div class="dp-wd">${w}</div>`).join('')}${cells}</div>
    <div class="dp-ft"><button type="button" class="btn sm ghost" data-today tabindex="-1">${L.today}</button></div>`;
}
document.addEventListener('mousedown', e => { if (dpPop && !dpPop.contains(e.target) && !dpOwner.contains(e.target)) dpClose(); });
document.addEventListener('keydown', e => {
  if (!dpPop) return;
  const step = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -7, ArrowDown: 7 }[e.key];
  if (step) { e.preventDefault(); dpKb = addDays(dpKb, step); const k = parseYmd(dpKb); dpView = new Date(k.getFullYear(), k.getMonth(), 1); dpDraw(); }
  else if (e.key === 'PageUp' || e.key === 'PageDown') { e.preventDefault(); dpView.setMonth(dpView.getMonth() + (e.key === 'PageUp' ? -1 : 1)); dpDraw(); }
  else if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); e.stopPropagation(); dpPick(dpKb); }
  else if (e.key === 'Escape') { e.preventDefault(); const o = dpOwner; dpClose(); o.focus(); }
  else if (e.key === 'Tab') dpClose();
}, true);
addEventListener('resize', dpPlace);
addEventListener('scroll', e => { if (dpPop && !dpPop.contains(e.target)) dpClose(); }, true);

function licStatus(start, end) {
  const td = today();
  if (end < td) return { k: 'expired', cls: 'bad', txt: t('sExpired') };
  if (start > td) return { k: 'future', cls: 'dim', txt: t('sFuture') };
  const left = daysBetween(td, end) + 1;
  if (left <= 7) return { k: 'soon', cls: 'warn', txt: t('sSoon', left), left };
  return { k: 'active', cls: 'ok', txt: t('sActive'), left };
}

// ── Supabase ──
const sb = supabase.createClient(SUPABASE_URL, SUPABASE_ANON);
emailjs.init(EMAILJS_PUBLIC_KEY);
let currentUser = null, hist = [], orders = null, issued = null;
let kind = 'lic', cams = null, histFilter = 'all', ordFilter = 'open';

sb.auth.onAuthStateChange((_e, session) => {
  const u = session?.user || null;
  if (u && currentUser && u.id === currentUser.id) return; // token refresh — don't reset the form
  currentUser = u;
  u ? showApp() : showLogin();
});

async function doLogin() {
  const email = $('loginEmail').value.trim(), pass = $('loginPass').value, err = $('loginErr'), btn = $('loginBtn');
  err.textContent = '';
  if (!email || !pass) { err.textContent = t('errFillLoginFields'); return; }
  btn.disabled = true; btn.textContent = t('loggingIn');
  const { error } = await sb.auth.signInWithPassword({ email, password: pass });
  btn.disabled = false; btn.textContent = t('loginBtn');
  if (error) err.textContent = /invalid/i.test(error.message) ? t('errBadLogin') : error.message;
}
async function doLogout() { await sb.auth.signOut(); }
function showLogin() { $('loginScreen').style.display = 'flex'; $('appShell').style.display = 'none'; }
async function showApp() {
  $('loginScreen').style.display = 'none';
  $('appShell').style.display = 'grid';
  $('userEmail').textContent = currentUser.email;
  try { localStorage.setItem('nr.notrack', '1'); } catch (_) {} // don't count the admin's own visits
  setKind('lic', true);
  applyLang();
  loadHistory();
  loadOrders(true);
  loadVisNow();
}

// ── Navigation ──
function go(view) {
  document.querySelectorAll('.nav').forEach(b => b.classList.toggle('active', b.dataset.view === view));
  document.querySelectorAll('.view').forEach(v => v.classList.toggle('active', v.id === 'view-' + view));
  if (view === 'orders') loadOrders();
  if (view === 'visits') loadVisits();
  if (view === 'app') loadApp();
  window.scrollTo({ top: 0 });
}
document.querySelectorAll('.nav').forEach(b => b.addEventListener('click', () => go(b.dataset.view)));

// ── Issue form ──
const DUR = { lic: [[1, 'd'], [2, 'd'], [3, 'd'], [7, 'd'], [30, 'd']], key: [[30, 'm1'], [90, 'm3'], [180, 'm6'], [365, 'y']] };
const CAMS = [1, 2, 4, 6, 8, null];

function setKind(k, reset) {
  kind = k;
  document.querySelectorAll('.kind').forEach(b => { const on = b.dataset.kind === k; b.classList.toggle('on', on); b.setAttribute('aria-checked', on); });
  document.querySelectorAll('[data-only]').forEach(el => { el.hidden = el.dataset.only !== k; });
  if (reset || !$('fStart').value) $('fStart').value = today();
  $('fEnd').value = addDays($('fStart').value, (k === 'lic' ? 1 : 365) - 1);
  dirty();
}
document.querySelectorAll('.kind').forEach(b => b.addEventListener('click', () => setKind(b.dataset.kind)));

function renderChips() {
  const s = $('fStart').value, e = $('fEnd').value;
  const cur = isYmd(s) && isYmd(e) ? daysBetween(s, e) + 1 : 0;
  $('durChips').innerHTML = DUR[kind].map(([n, u]) => {
    const lbl = u === 'd' ? t('dDay', n) : u === 'y' ? t('dYear') : t('dMonth', +u.slice(1));
    return `<button type="button" class="chip${cur === n ? ' on' : ''}" data-dur="${n}">${esc(lbl)}</button>`;
  }).join('');
  $('camChips').innerHTML = CAMS.map(n => `<button type="button" class="chip${cams === n ? ' on' : ''}" data-cams="${n ?? ''}">${n ?? '∞ ' + esc(t('unlimited'))}</button>`).join('');
}
$('durChips').addEventListener('click', e => { const b = e.target.closest('[data-dur]'); if (!b) return; if (!isYmd($('fStart').value)) $('fStart').value = today(); $('fEnd').value = addDays($('fStart').value, +b.dataset.dur - 1); dirty(); });
$('camChips').addEventListener('click', e => { const b = e.target.closest('[data-cams]'); if (!b) return; cams = b.dataset.cams ? +b.dataset.cams : null; dirty(); });

const normHwid = v => (v || '').toUpperCase().replace(/[^0-9A-F]/g, '');
$('fHwid').addEventListener('input', () => { const p = $('fHwid').selectionStart, before = $('fHwid').value; $('fHwid').value = normHwid(before).slice(0, 16); if (before === $('fHwid').value) $('fHwid').setSelectionRange(p, p); });
$('fStart').addEventListener('change', () => { const s = $('fStart').value, e = $('fEnd').value; if (isYmd(s) && isYmd(e) && e < s) $('fEnd').value = s; });
$('issueForm').addEventListener('input', dirty);
$('issueForm').addEventListener('change', dirty);

function readForm() {
  const features = ['competition'];
  if ($('fAnalyze').checked) features.push('analyze');
  return {
    kind, event: $('fEvent').value.trim(), hwid: normHwid($('fHwid').value), start: $('fStart').value, end: $('fEnd').value,
    features, maxCameras: cams, org: $('fOrg').value.trim(), phone: $('fPhone').value.trim(), email: $('fEmail').value.trim(),
    notes: $('fNotes').value.trim(), paid: $('fPaid').checked,
  };
}

// Any edit after signing returns the card to draft — the shown result must always match the form.
function dirty() {
  if (issued) { issued = null; $('result').hidden = true; $('result').innerHTML = ''; }
  document.querySelectorAll('.in.err').forEach(el => el.classList.remove('err'));
  $('formErr').textContent = '';
  renderChips(); renderPreview();
}

function renderPreview() {
  const f = readForm();
  $('lcKind').textContent = f.kind === 'lic' ? '.LIC' : 'KEY';
  $('lcKind').className = 'pill ' + f.kind;
  $('lcState').textContent = issued ? '✓ ' + t('signed') : t('draft');
  $('lcState').className = 'pill ' + (issued ? 'ok' : 'dim');
  $('licCard').classList.toggle('issued', !!issued);
  const title = f.kind === 'lic' ? f.event : (f.org || (f.hwid ? 'Machine ' + f.hwid.slice(0, 4) + '…' : ''));
  $('lcTitle').textContent = title || (f.kind === 'lic' ? t('eventPh') : t('hwidPh'));
  $('lcTitle').classList.toggle('ph', !title);
  $('lcOrg').textContent = f.kind === 'lic' ? f.org : '';
  $('lcHwid').textContent = f.hwid || '—';
  $('lcFeats').textContent = f.features.join(' + ');
  $('lcCams').textContent = f.maxCameras ?? '∞';
  const okDates = isYmd(f.start) && isYmd(f.end) && f.end >= f.start;
  const n = okDates ? daysBetween(f.start, f.end) + 1 : 0;
  $('lcPeriod').textContent = okDates ? `${f.start} → ${f.end}` : '—';
  $('lcDays').textContent = okDates ? n : '—';
  $('lcDaysLbl').textContent = t('daysLbl');
  const hint = $('durHint');
  if (okDates) {
    hint.innerHTML = t('durHint', n, esc(f.start), esc(f.end)) + (f.start < today() ? '<br>' + esc(t('startPast')) : '');
    hint.className = 'hint' + (f.start < today() ? ' warn' : '');
  } else hint.textContent = '';
  // Machine ID feedback (+ who had it before, from history)
  const hh = $('hwidHint');
  if (f.kind === 'key' && f.hwid) {
    const prev = hist.find(h => h.hwid === f.hwid && h.organization);
    hh.textContent = f.hwid.length === 16 ? t('hwidOk') + (prev ? ' · ' + t('hwidKnown', prev.organization) : '') : t('hwidLeft', 16 - f.hwid.length);
    hh.className = 'hint' + (f.hwid.length === 16 ? '' : ' warn');
  } else hh.textContent = '';
  if (!$('genBtn').disabled) $('genLbl').textContent = f.kind === 'lic' ? t('genLic') : t('genKey');
}

function fail(msg, id) { $('formErr').textContent = msg; if (id) { $(id).classList.add('err'); $(id).focus(); } }

async function callSign(payload) {
  const { data: { session } } = await sb.auth.getSession();
  if (!session) throw new Error(t('errReLogin'));
  const res = await fetch(SIGN_FN_URL, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${session.access_token}`, apikey: SUPABASE_ANON },
    body: JSON.stringify(payload),
  });
  const out = await res.json().catch(() => ({}));
  if (res.status === 401) throw new Error(t('errReLogin'));
  if (!res.ok || !out.token) throw new Error(out.error || `Signing failed (${res.status})`);
  return out.token;
}

// Latin file names even for Cyrillic event names (old code stripped them to "_").
const TR = { а:'a',б:'b',в:'v',г:'g',д:'d',е:'e',ё:'yo',ж:'j',з:'z',и:'i',й:'i',к:'k',л:'l',м:'m',н:'n',о:'o',ө:'u',п:'p',р:'r',с:'s',т:'t',у:'u',ү:'u',ф:'f',х:'kh',ц:'ts',ч:'ch',ш:'sh',щ:'sh',ъ:'',ы:'y',ь:'',э:'e',ю:'yu',я:'ya' };
const fileSafe = s => s.toLowerCase().split('').map(c => TR[c] ?? c).join('').replace(/\s+/g, '_').replace(/[^a-z0-9_\-]/g, '').replace(/_+/g, '_').slice(0, 60) || 'event';
const licFilename = (event, start, end) => `${fileSafe(event)}_${start}_${end}_neuroreplay.lic`;

let busy = false;
async function generate() {
  if (busy) return;
  const f = readForm();
  $('formErr').textContent = '';
  if (f.kind === 'lic' && !f.event) return fail(t('errNeedEventName'), 'fEvent');
  if (f.kind === 'key' && f.hwid.length !== 16) return fail(t('errNeedHwid'), 'fHwid');
  if (!isYmd(f.start) || !isYmd(f.end)) return fail(t('errNeedDates'), isYmd(f.start) ? 'fEnd' : 'fStart');
  if (f.end < f.start) return fail(t('errBadEndDate'), 'fEnd');
  if (f.paid) {
    if (!f.org) return fail(t('errNeedOrg'), 'fOrg');
    if (!f.phone) return fail(t('errNeedPhone'), 'fPhone');
    if (!f.email) return fail(t('errNeedEmail'), 'fEmail');
  }
  busy = true;
  const btn = $('genBtn'); btn.disabled = true; $('genLbl').textContent = t('generating');
  try {
    const token = await callSign(f.kind === 'lic'
      ? { type: 'lic', event: f.event, start: f.start, end: f.end, features: f.features, maxCameras: f.maxCameras ?? undefined }
      : { type: 'key', hwid: f.hwid, start: f.start, end: f.end, features: f.features, maxCameras: f.maxCameras ?? undefined });
    issued = { ...f, token, filename: f.kind === 'lic' ? licFilename(f.event, f.start, f.end) : null };
    renderPreview(); renderResult();
    if (f.kind === 'lic') {
      await copyText(`Subject: ${t('emailSubject', f.org, f.event)}\n\n${t('emailBody', { org: f.org, phone: f.phone, start: f.start, end: f.end })}`, t('emailCopied'));
    } else {
      await copyText(token, t('keyCopied'));
    }
    await saveHistoryItem(issued);
    if (f.kind === 'key' && f.paid && f.email) sendKeyEmail(issued);
  } catch (e) {
    fail(t('errPrefix') + e.message);
  } finally {
    busy = false; btn.disabled = false; renderPreview();
  }
}

function renderResult() {
  const r = $('result'), i = issued;
  if (!i) { r.hidden = true; return; }
  r.hidden = false;
  if (i.kind === 'lic') {
    r.innerHTML = `<button class="btn ok big" id="rDl">${icon('dl')}${esc(t('dlLic'))}</button>
      <div class="fname">${esc(i.filename)}</div>
      <div class="btns2"><button class="btn sm" id="rSubj">${icon('copy')}${esc(t('copySubject'))}</button><button class="btn sm" id="rBody">${icon('mail')}${esc(t('copyBody'))}</button></div>`;
    $('rDl').onclick = () => downloadLic(i.token, i.filename);
    $('rSubj').onclick = () => copyText(t('emailSubject', i.org, i.event));
    $('rBody').onclick = () => copyText(t('emailBody', { org: i.org, phone: i.phone, start: i.start, end: i.end }));
  } else {
    r.innerHTML = `<div class="keybox">${esc(i.token)}</div>
      <div class="btns2"><button class="btn ok" id="rCopy">${icon('copy')}${esc(t('copyKey'))}</button>
      <button class="btn" id="rMail" ${i.email ? '' : 'disabled'}>${icon('mail')}${esc(t('sendEmail'))}</button></div>`;
    $('rCopy').onclick = () => copyText(i.token, t('keyCopied'));
    $('rMail').onclick = () => sendKeyEmail(i);
  }
}

function downloadLic(token, filename) {
  const url = URL.createObjectURL(new Blob([token], { type: 'application/octet-stream' }));
  const a = document.createElement('a'); a.href = url; a.download = filename; a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
async function copyText(s, msg) {
  try { await navigator.clipboard.writeText(s); toast(msg || t('copied')); } catch (_) {}
}

async function sendKeyEmail(i) {
  try {
    await emailjs.send(EMAILJS_SERVICE_ID, EMAILJS_TEMPLATE_ID, {
      to_email: i.email, org_name: i.org || '—', phone: i.phone || '—', start_date: i.start, end_date: i.end,
      machine_id: i.hwid || '—', license_key: i.token || '—',
    });
    toast(t('toastEmailSent') + i.email);
  } catch (e) { toast(t('toastEmailFail')); console.warn('EmailJS error:', e); }
}

// Enter in a single-line field signs (as before); never from the login form or textareas.
$('issueForm').addEventListener('keydown', e => { if (e.key === 'Enter' && e.target.tagName === 'INPUT') { e.preventDefault(); generate(); } });

// ── History ──
async function loadHistory() {
  const { data, error } = await sb.from('keygen_history').select('*').order('created_at', { ascending: false }).limit(500);
  if (error) { console.warn('History load error:', error.message); hist = []; } else hist = data || [];
  renderHist(); renderPreview();
}

async function saveHistoryItem(i) {
  const row = {
    type: i.kind, event_name: i.kind === 'lic' ? i.event : null, hwid: i.kind === 'key' ? i.hwid : null,
    start_date: i.start, end_date: i.end,
    // .lic tokens are stored too so the file can be downloaded again later.
    generated_key: i.token,
    organization: i.org || null, phone: i.phone || null, email: i.email || null, notes: i.notes || null,
    is_paid: !!i.paid, features: i.features.join(','), max_cameras: i.maxCameras ?? null,
    created_by: currentUser?.email || 'unknown',
  };
  const { error } = await sb.from('keygen_history').insert(row);
  if (error) { toast(t('toastHistSaveFail')); console.warn(error); } else await loadHistory();
}

const FILTERS = ['all', 'active', 'expired', 'unpaid'];
function renderFilters() {
  $('histFilter').innerHTML = FILTERS.map(k => `<button class="${histFilter === k ? 'on' : ''}" data-f="${k}">${esc(t('f' + k[0].toUpperCase() + k.slice(1)))}</button>`).join('');
  $('ordFilter').innerHTML = ['open', 'all'].map(k => `<button class="${ordFilter === k ? 'on' : ''}" data-o="${k}">${k === 'open' ? esc(t('stNew')) + ' + ' + esc(t('stContacted')) : esc(t('fAll'))}</button>`).join('');
}
$('histFilter').addEventListener('click', e => { const b = e.target.closest('[data-f]'); if (!b) return; histFilter = b.dataset.f; renderFilters(); renderHist(); });
$('ordFilter').addEventListener('click', e => { const b = e.target.closest('[data-o]'); if (!b) return; ordFilter = b.dataset.o; renderFilters(); renderOrders(); });
$('histQ').addEventListener('input', () => renderHist());

function histRows() {
  const q = $('histQ').value.trim().toLowerCase();
  return hist.filter(h => {
    const st = licStatus(h.start_date, h.end_date).k;
    if (histFilter === 'active' && !(st === 'active' || st === 'soon')) return false;
    if (histFilter === 'expired' && st !== 'expired') return false;
    if (histFilter === 'unpaid' && h.is_paid) return false;
    if (!q) return true;
    return [h.event_name, h.hwid, h.organization, h.phone, h.email, h.notes, h.created_by].some(v => v && String(v).toLowerCase().includes(q));
  });
}

function renderHist() {
  $('cntHist').textContent = hist.length;
  const sts = hist.map(h => licStatus(h.start_date, h.end_date).k);
  const stat = (n, l) => `<div class="stat"><b>${n}</b><span>${esc(l)}</span></div>`;
  $('histStats').innerHTML = stat(hist.length, t('stTotal')) + stat(sts.filter(s => s === 'active' || s === 'soon').length, t('stActive'))
    + stat(sts.filter(s => s === 'soon').length, t('stSoon')) + stat(hist.filter(h => !h.is_paid).length, t('stUnpaid'));
  const rows = histRows();
  if (!rows.length) { $('histList').innerHTML = `<div class="empty">${esc(t('histEmpty'))}</div>`; updateSel(); return; }
  $('histList').innerHTML = rows.map(h => {
    const st = licStatus(h.start_date, h.end_date);
    const name = h.type === 'lic' ? (h.event_name || '—') : (h.organization || h.hwid || '—');
    const sub = [h.type === 'key' ? h.hwid : h.organization, h.phone, h.email].filter(Boolean).join(' · ');
    const extra = (h.features || '').split(',').filter(f => f && f !== 'competition');
    const dl = h.generated_key
      ? (h.type === 'lic' ? `<button class="icon-btn" title=".lic" data-act="dl" data-id="${h.id}">${icon('dl')}</button>` : `<button class="icon-btn" title="Copy" data-act="copy" data-id="${h.id}">${icon('copy')}</button>`)
      : `<button class="icon-btn" title="${esc(t('noToken'))}" disabled style="opacity:.3">${icon('dl')}</button>`;
    return `<div class="item">
      <input type="checkbox" class="cb" value="${h.id}" aria-label="select">
      <span class="pill ${h.type === 'lic' ? 'lic' : 'key'}">${h.type === 'lic' ? '.LIC' : 'KEY'}</span>
      <div class="nm"><b title="${esc(name)}">${esc(name)}</b><span title="${esc(sub)}">${esc(sub) || '&nbsp;'}${h.notes ? ' — <i>' + esc(h.notes) + '</i>' : ''}</span></div>
      <div class="tags">
        ${extra.map(f => `<span class="pill key">+${esc(f)}</span>`).join('')}
        ${h.max_cameras ? `<span class="pill dim">${esc(h.max_cameras)} cam</span>` : ''}
        <span class="pill ${st.cls}">${esc(st.txt)}</span>
        <button class="pill ${h.is_paid ? 'ok' : 'warn'} paid-tg" data-act="paid" data-id="${h.id}" title="${esc(t('togglePaid'))}">${esc(h.is_paid ? t('paidLabel') : t('unpaidLabel'))}</button>
      </div>
      <div class="row"><div class="per">${esc(h.start_date)} → ${esc(h.end_date)}<small>${esc((h.created_by || '').split('@')[0])} · ${esc((h.created_at || '').slice(0, 10))}</small></div>
        <div class="acts">${dl}<button class="icon-btn danger" title="Delete" data-act="del" data-id="${h.id}">${icon('trash')}</button></div></div>
    </div>`;
  }).join('');
  updateSel();
}

$('histList').addEventListener('change', e => { if (e.target.classList.contains('cb')) updateSel(); });
$('histList').addEventListener('click', async e => {
  const b = e.target.closest('[data-act]'); if (!b) return;
  const h = hist.find(x => String(x.id) === b.dataset.id); if (!h) return;
  if (b.dataset.act === 'dl') downloadLic(h.generated_key, licFilename(h.event_name || 'event', h.start_date, h.end_date));
  if (b.dataset.act === 'copy') copyText(h.generated_key, t('keyCopied'));
  if (b.dataset.act === 'del') {
    if (!confirm(t('confirmDelete1'))) return;
    const { error } = await sb.from('keygen_history').delete().eq('id', h.id);
    if (error) { toast(t('toastDeleteFail')); return; }
    toast(t('toastDeleted')); loadHistory();
  }
  if (b.dataset.act === 'paid') {
    const { data, error } = await sb.from('keygen_history').update({ is_paid: !h.is_paid }).eq('id', h.id).select();
    if (error || !data || !data.length) { toast(t('toastUpdateFail')); return; }
    h.is_paid = !h.is_paid; renderHist();
  }
});
function updateSel() {
  const n = document.querySelectorAll('#histList .cb:checked').length;
  $('histDelSel').hidden = !n;
  $('histDelSel').querySelector('span').textContent = t('deleteN', n);
}
async function deleteSelectedHist() {
  const ids = [...document.querySelectorAll('#histList .cb:checked')].map(el => Number(el.value)).filter(Boolean);
  if (!ids.length || !confirm(t('confirmDeleteN', ids.length))) return;
  const { error } = await sb.from('keygen_history').delete().in('id', ids);
  if (error) { toast(t('toastDeleteFail')); return; }
  toast(t('toastDeleted')); loadHistory();
}
// Used to run silently on every login — now an explicit, confirmed action.
async function purgeExpiredUnpaid() {
  const n = hist.filter(h => !h.is_paid && h.end_date < today()).length;
  if (!n) { toast(t('purgeNone')); return; }
  if (!confirm(t('confirmPurge', n))) return;
  const { error } = await sb.from('keygen_history').delete().lt('end_date', today()).eq('is_paid', false);
  if (error) { toast(t('toastDeleteFail')); return; }
  toast(t('toastDeleted')); loadHistory();
}
function exportHist(fmt) {
  const rows = histRows();
  if (!rows.length) { toast(t('histEmpty')); return; }
  let blob;
  if (fmt === 'csv') {
    const cols = ['id', 'created_at', 'type', 'event_name', 'hwid', 'start_date', 'end_date', 'features', 'max_cameras', 'organization', 'phone', 'email', 'notes', 'is_paid', 'created_by'];
    const cell = v => { const s = v == null ? '' : String(v); return /[",\n]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s; };
    blob = new Blob(['﻿' + [cols.join(',')].concat(rows.map(r => cols.map(c => cell(r[c])).join(','))).join('\n')], { type: 'text/csv' });
  } else blob = new Blob([JSON.stringify(rows, null, 2)], { type: 'application/json' });
  const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = `neuroreplay-licenses-${today()}.${fmt}`; a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 1000);
}

// ── Orders ──
const ORDER_STATUS = ['new', 'contacted', 'done'];
const stLabel = s => ({ new: t('stNew'), contacted: t('stContacted'), done: t('stDone') })[s] || s;
async function loadOrders(quiet) {
  if (!quiet) $('ordersList').innerHTML = `<div class="empty">${esc(t('ordersLoading'))}</div>`;
  const { data, error } = await sb.from('demo_requests').select('*').order('created_at', { ascending: false });
  if (error) {
    orders = null; $('cntOrders').textContent = '·';
    $('ordersList').innerHTML = `<div class="empty">${esc(t('ordersLoadFail'))}${esc(error.message)}<br><br>${esc(t('ordersNoTable'))}</div>`;
    return;
  }
  orders = data || [];
  renderOrders();
}
function renderOrders() {
  if (!orders) return;
  const fresh = orders.filter(o => (o.status || 'new') === 'new').length;
  $('cntOrders').textContent = fresh || orders.length;
  $('cntOrders').classList.toggle('hot', fresh > 0);
  const list = ordFilter === 'open' ? orders.filter(o => o.status !== 'done') : orders;
  if (!list.length) { $('ordersList').innerHTML = `<div class="empty">${esc(t('ordersEmpty'))}</div>`; return; }
  $('ordersList').innerHTML = list.map(o => {
    const st = ORDER_STATUS.includes(o.status) ? o.status : 'new';
    const next = ORDER_STATUS[(ORDER_STATUS.indexOf(st) + 1) % ORDER_STATUS.length];
    const when = o.created_at ? new Date(o.created_at).toLocaleString(lang === 'mn' ? 'mn-MN' : 'en-GB', { month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit' }) : '';
    const meta = [];
    if (o.email) meta.push(`<span><a href="mailto:${esc(o.email)}">${esc(o.email)}</a></span>`);
    if (o.phone) meta.push(`<span><a href="tel:${esc(o.phone)}">${esc(o.phone)}</a></span>`);
    if (o.usecase) meta.push(`<span>${esc(o.usecase)}</span>`);
    if (o.cameras) meta.push(`<span>${esc(o.cameras)} cam</span>`);
    if (o.plan) meta.push(`<span>${esc(o.plan)}</span>`);
    if (o.preferred_language) meta.push(`<span>${esc(o.preferred_language)}</span>`);
    return `<div class="card order">
      <div class="order-top"><div><b>${esc(o.fullname || '—')}</b>${o.organization ? `<div class="org">${esc(o.organization)}</div>` : ''}</div><span class="when">${esc(when)}</span></div>
      ${meta.length ? `<div class="meta">${meta.join('')}</div>` : ''}
      ${o.message ? `<div class="msg">${esc(o.message)}</div>` : ''}
      <div class="order-acts">
        <span class="pill ${st === 'new' ? 'key' : st === 'contacted' ? 'warn' : 'ok'}">${esc(stLabel(st))}</span>
        <button class="btn sm" data-oact="status" data-id="${o.id}" data-next="${next}">→ ${esc(stLabel(next))}</button>
        <span class="sp"></span>
        <button class="btn sm danger" data-oact="del" data-id="${o.id}">${icon('trash')}<span>${esc(t('orderDelete'))}</span></button>
        <button class="btn sm primary" data-oact="issue" data-id="${o.id}">${icon('arrow')}${esc(t('orderIssue'))}</button>
      </div></div>`;
  }).join('');
}
$('ordersList').addEventListener('click', async e => {
  const b = e.target.closest('[data-oact]'); if (!b) return;
  const o = orders.find(x => String(x.id) === b.dataset.id); if (!o) return;
  if (b.dataset.oact === 'status') {
    const { error } = await sb.from('demo_requests').update({ status: b.dataset.next }).eq('id', o.id);
    if (error) { toast(t('errPrefix') + error.message); return; }
    o.status = b.dataset.next; renderOrders();
  }
  if (b.dataset.oact === 'del') {
    if (!b.classList.contains('confirm')) {
      b.classList.add('confirm'); b.querySelector('span').textContent = t('orderConfirmDelete');
      clearTimeout(b._t); b._t = setTimeout(() => { b.classList.remove('confirm'); b.querySelector('span').textContent = t('orderDelete'); }, 3000);
      return;
    }
    const { data, error } = await sb.from('demo_requests').delete().eq('id', o.id).select();
    if (error) { toast(t('errPrefix') + error.message); return; }
    if (!data || !data.length) { toast(t('orderNoDeletePerm')); return; }
    toast(t('toastDeleted')); loadOrders(true);
  }
  if (b.dataset.oact === 'issue') {
    go('issue');
    $('fOrg').value = o.organization || o.fullname || '';
    $('fPhone').value = o.phone || '';
    $('fEmail').value = o.email || '';
    $('fNotes').value = `#${o.id} ${o.fullname || ''}`.trim();
    const n = Number(o.cameras);
    cams = CAMS.includes(n) ? n : (n > 0 ? n : null);
    dirty();
    (kind === 'lic' ? $('fEvent') : $('fHwid')).focus();
    toast(t('prefilled'));
  }
});

// ── Visitors (site_visits: one row per page view, written by /api/track) ──
const VIS_RANGES = [['1', 'rToday'], ['7', 'r7'], ['30', 'r30'], ['90', 'r90']];
const VIS_MAX = 20000;
let visRange = '7', visRows = null, visNow = 0, visErr = null, visTrunc = false;
let dlRows = [], dlErr = null;   // site_downloads (written by /api/download)
const DL_PLATFORMS = { windows: 'Windows', 'mac-arm64': 'Mac (Apple Silicon)', 'mac-x64': 'Mac (Intel)' };
const dlPlatform = d => (DL_PLATFORMS[d.platform] || d.platform || '?') + (d.version ? ' · ' + d.version : '');

function renderVisRange() {
  $('visRange').innerHTML = VIS_RANGES.map(([v, k]) => `<button data-r="${v}" class="${v === visRange ? 'on' : ''}">${esc(t(k))}</button>`).join('');
}
$('visRange').addEventListener('click', e => {
  const b = e.target.closest('[data-r]'); if (!b || b.dataset.r === visRange) return;
  visRange = b.dataset.r; loadVisits();
});
function visSince() {
  const d = new Date(); d.setHours(0, 0, 0, 0); d.setDate(d.getDate() - (Number(visRange) - 1));
  return d;
}
async function loadVisits() {
  renderVisRange();
  $('visBody').innerHTML = `<div class="empty">${esc(t('vLoading'))}</div>`;
  const since = visSince().toISOString();
  const rows = []; visErr = null; visTrunc = false;
  for (let from = 0; from < VIS_MAX; from += 1000) {
    const { data, error } = await sb.from('site_visits').select('*')
      .gte('created_at', since).order('created_at', { ascending: false }).range(from, from + 999);
    if (error) { visErr = error.message; break; }
    rows.push(...(data || []));
    if (!data || data.length < 1000) break;
    if (from + 1000 >= VIS_MAX) visTrunc = true;
  }
  visRows = visErr ? null : rows;
  const dl = await sb.from('site_downloads').select('*').gte('created_at', since).order('created_at', { ascending: false }).limit(5000);
  dlErr = dl.error ? dl.error.message : null; dlRows = dl.error ? [] : (dl.data || []);
  await loadVisNow();
  renderVisits();
}
async function loadVisNow() {
  const { data, error } = await sb.from('site_visits').select('visitor_id')
    .gte('last_seen', new Date(Date.now() - 2 * 60000).toISOString()).limit(1000);
  visNow = error ? 0 : new Set((data || []).map(r => r.visitor_id || r.id)).size;
  const c = $('cntNow'); c.hidden = !visNow; c.textContent = visNow;
}

const fmtDur = s => {
  s = Math.round(s || 0);
  if (s < 60) return s + 's';
  if (s < 3600) return Math.floor(s / 60) + 'm ' + String(s % 60).padStart(2, '0') + 's';
  return Math.floor(s / 3600) + 'h ' + String(Math.floor(s % 3600 / 60)).padStart(2, '0') + 'm';
};
const SRC_HOSTS = [
  [/(^|\.)google\./, 'Google'], [/(^|\.)(facebook\.com|fb\.com|fb\.me)$/, 'Facebook'], [/(^|\.)instagram\.com$/, 'Instagram'],
  [/(^|\.)(youtube\.com|youtu\.be)$/, 'YouTube'], [/(^|\.)(t\.co|twitter\.com|x\.com)$/, 'X / Twitter'], [/(^|\.)(linkedin\.com|lnkd\.in)$/, 'LinkedIn'],
  [/(^|\.)bing\.com$/, 'Bing'], [/(^|\.)yandex\./, 'Yandex'], [/(^|\.)duckduckgo\.com$/, 'DuckDuckGo'], [/(^|\.)(chatgpt\.com|openai\.com)$/, 'ChatGPT'],
  [/(^|\.)perplexity\.ai$/, 'Perplexity'], [/(^|\.)(t\.me|telegram\.org)$/, 'Telegram'], [/(^|\.)github\.com$/, 'GitHub'], [/(^|\.)tiktok\.com$/, 'TikTok'],
];
function visSource(r) {
  const u = (r.utm_source || '').toLowerCase();
  if (u) return u === 'facebook' || u === 'fb' ? 'Facebook' : u === 'google-ads' ? 'Google Ads' : u === 'google' ? 'Google' : r.utm_source;
  const h = (r.ref_host || '').toLowerCase();
  if (!h) return t('vDirect');
  const m = SRC_HOSTS.find(([re]) => re.test(h));
  return m ? m[1] : h;
}
const MN_COUNTRIES = { MN: 'Монгол', RU: 'Орос', CN: 'Хятад', KZ: 'Казахстан', UZ: 'Узбекистан', KG: 'Киргиз', KR: 'Өмнөд Солонгос', JP: 'Япон',
  US: 'АНУ', CA: 'Канад', GB: 'Их Британи', DE: 'Герман', FR: 'Франц', TR: 'Турк', AU: 'Австрали', IN: 'Энэтхэг', NL: 'Нидерланд',
  SG: 'Сингапур', HK: 'Хонконг', TW: 'Тайвань', AE: 'Арабын Нэгдсэн Эмират', PL: 'Польш', UA: 'Украин', IT: 'Итали', ES: 'Испани', SE: 'Швед', FI: 'Финланд', IE: 'Ирланд' };
const VIS_PAGES = { mn: { '/': 'Нүүр хуудас', '/help': 'Гарын авлага', '/competition': 'Тэмцээний заавар', '/try': 'Браузер дээр турших', '/admin': 'Admin' },
  en: { '/': 'Home', '/help': 'User guide', '/competition': 'Competition guide', '/try': 'Try in browser', '/admin': 'Admin' } };
const pageName = p => { const n = (VIS_PAGES[lang] || VIS_PAGES.en)[p]; return n ? `${n} · ${p}` : p; };
let visRegionNames = {};
function countryName(cc) {
  if (!cc) return t('vUnknown');
  if (lang === 'mn' && MN_COUNTRIES[cc]) return MN_COUNTRIES[cc];
  try {
    const dn = visRegionNames[lang] || (visRegionNames[lang] = new Intl.DisplayNames([lang === 'mn' ? 'mn' : 'en'], { type: 'region' }));
    return dn.of(cc) || cc;
  } catch (_) { return cc; }
}
const visPlace = s => [s.city, s.country ? countryName(s.country) : ''].filter(Boolean).join(', ') || t('vUnknown');

function visSessions(rows) {
  const by = new Map();
  rows.forEach(r => {
    const k = r.session_id || r.id;
    if (!by.has(k)) by.set(k, []);
    by.get(k).push(r);
  });
  return [...by.entries()].map(([key, list]) => {
    list.sort((a, b) => new Date(a.created_at) - new Date(b.created_at));
    const f = list[0];
    return {
      start: new Date(f.created_at), last: new Date(list[list.length - 1].last_seen || f.created_at),
      pages: list.map(r => r.path || '/'), dur: list.reduce((n, r) => n + (r.duration_sec || 0), 0),
      source: visSource(f), country: f.country, city: f.city, device: f.device, browser: f.browser, os: f.os,
      lang: f.lang, visitor: f.visitor_id || f.id,
      key, rows: list, region: f.region, ref: f.referrer, refHost: f.ref_host, screen: f.screen,
      utm: [f.utm_source, f.utm_medium, f.utm_campaign].filter(Boolean).join(' / '),
    };
  }).sort((a, b) => b.start - a.start);
}
function visTop(items, keyFn, valFn) {
  const m = new Map();
  items.forEach(x => { const k = keyFn(x); if (k == null) return; const v = m.get(k) || { k, n: 0, extra: [] }; v.n++; if (valFn) v.extra.push(valFn(x)); m.set(k, v); });
  return [...m.values()].sort((a, b) => b.n - a.n);
}
function visList(title, rows, { limit = 10, fmt = r => esc(r.k), extra = null } = {}) {
  if (!rows.length) return '';
  const max = rows[0].n, total = rows.reduce((n, r) => n + r.n, 0);
  return `<div class="card vcard"><h3>${esc(title)}</h3>${rows.slice(0, limit).map(r => `
    <div class="vrow"><i style="width:${Math.max(2, Math.round(r.n / max * 100))}%"></i><span class="l" title="${esc(r.k)}">${fmt(r)}</span>
      ${extra ? `<span class="x">${extra(r)}</span>` : ''}<span class="n">${r.n}</span><span class="x">${Math.round(r.n / total * 100)}%</span></div>`).join('')}</div>`;
}
function visChart(rows, sessions) {
  const days = Number(visRange), bars = [];
  if (days === 1) {
    for (let h = 0; h < 24; h++) bars.push({ l: String(h).padStart(2, '0'), n: 0 });
    rows.forEach(r => { bars[new Date(r.created_at).getHours()].n++; });
  } else {
    const start = visSince();
    for (let i = 0; i < days; i++) { const d = new Date(start); d.setDate(d.getDate() + i); bars.push({ key: ymd(d), l: `${d.getMonth() + 1}/${d.getDate()}`, set: new Set() }); }
    const idx = new Map(bars.map((b, i) => [b.key, i]));
    sessions.forEach(s => { const i = idx.get(ymd(s.start)); if (i != null) bars[i].set.add(s.visitor); });
    bars.forEach(b => { b.n = b.set.size; });
  }
  const max = Math.max(1, ...bars.map(b => b.n));
  const every = bars.length > 31 ? 7 : bars.length > 14 ? 3 : bars.length > 12 ? 2 : 1;
  const showNum = bars.length <= 31;
  return `<div class="card vcard"><h3>${esc(t(days === 1 ? 'vHourly' : 'vDaily'))}</h3>
    <div class="vchart">${bars.map(b => `<div class="b ${b.n ? '' : 'zero'}" title="${esc(b.l)}: ${b.n}">${showNum && b.n ? `<em>${b.n}</em>` : ''}<i style="height:${Math.round(b.n / max * 100)}%"></i></div>`).join('')}</div>
    <div class="vaxis">${bars.map((b, i) => `<span>${i % every === 0 ? esc(b.l) : ''}</span>`).join('')}</div></div>`;
}
function renderVisits() {
  if (!$('visBody') || !currentUser) return;
  renderVisRange();
  if (visErr) { $('visBody').innerHTML = `<div class="empty">${esc(t('vLoadFail'))}${esc(visErr)}<br><br>${esc(t('vNoTable'))}</div>`; return; }
  if (!visRows) return;
  const rows = visRows, ses = visSessions(rows);
  const stat = (n, l, cls = '') => `<div class="stat ${cls}"><b>${n}</b><span>${esc(l)}</span></div>`;
  const visitors = new Set(ses.map(s => s.visitor)).size;
  const avg = ses.length ? ses.reduce((n, s) => n + s.dur, 0) / ses.length : 0;
  const bounce = ses.length ? Math.round(ses.filter(s => s.pages.length === 1).length / ses.length * 100) : 0;
  const dlOk = dlRows.filter(d => d.result === 'ok');
  let html = `<div class="stats v6">${stat(visitors, t('vVisitors'))}${stat(ses.length, t('vSessions'))}${stat(rows.length, t('vViews'))}`
    + `${stat(fmtDur(avg), t('vAvg'))}${stat(dlErr ? '—' : dlOk.length, t('vDownloads'), 'dl')}${stat(visNow, t('vNow'), 'live')}</div>`
    + `<p class="vnote">${esc(t('vBounce', bounce))} · ${esc(t('vNoTrack'))}${visTrunc ? ' ' + esc(t('vTrunc', VIS_MAX)) : ''}</p>`;
  if (!rows.length) { $('visBody').innerHTML = html + `<div class="empty">${esc(t('vEmpty'))}</div>` + dlSection(ses); return; }

  html += visChart(rows, ses);
  const pages = visTop(rows, r => (r.path || '/').split('?')[0], r => r.duration_sec || 0);
  html += `<div class="vgrid">`
    + visList(t('vSources'), visTop(ses, s => s.source))
    + visList(t('vPages'), pages, { fmt: r => esc(pageName(r.k)), extra: r => fmtDur(r.extra.reduce((a, b) => a + b, 0) / r.extra.length) })
    + visList(t('vCountries'), visTop(ses, s => s.country || ''), { fmt: r => esc(r.k ? `${countryName(r.k)} (${r.k})` : t('vUnknown')) })
    + visList(t('vCities'), visTop(ses.filter(s => s.city), s => [s.city, s.country].filter(Boolean).join(', ')))
    + visList(t('vDevices'), visTop(ses, s => s.device || ''), { fmt: r => esc(r.k ? t(r.k) : t('vUnknown')) })
    + visList(t('vBrowsers'), visTop(ses, s => s.browser || t('vUnknown')))
    + visList(t('vOs'), visTop(ses, s => s.os || t('vUnknown')))
    + visList(t('vLangs'), visTop(rows, r => (r.lang || '?').toUpperCase()))
    + `</div>`;
  html += dlSection(ses);

  const loc = lang === 'mn' ? 'mn-MN' : 'en-GB';
  visSes = ses;
  const dlBySes = new Map();
  dlOk.forEach(d => { if (d.session_id) dlBySes.set(d.session_id, d); });
  html += `<div class="vsec-t">${esc(t('vRecent'))}</div>` + ses.slice(0, 60).map(s => `
    <div class="vsess" data-sk="${esc(s.key)}" role="button" tabindex="0" title="${esc(t('vDetails'))}">
      <div class="w">${esc(s.start.toLocaleString(loc, { month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', hour12: false }))}</div>
      <div title="${esc(visPlace(s))}">${esc(visPlace(s))}<span class="sub">${esc(s.source)}</span></div>
      <div>${esc(s.device ? t(s.device) : '')}<span class="sub">${esc([s.browser, s.os].filter(Boolean).join(' · '))}</span></div>
      <div class="pp" title="${esc(s.pages.join(' → '))}">${dlBySes.has(s.key) ? `<span class="dlb" title="${esc(t('dInSession'))}">⬇ ${esc(DL_PLATFORMS[dlBySes.get(s.key).platform] || '')}</span>` : ''}${esc(t('vPagesN', s.pages.length))}: ${esc(s.pages.join(' → '))}</div>
      <div class="d">${esc(fmtDur(s.dur))}</div>
      <div class="go"><span class="btn sm">${esc(t('vDetails'))} ${icon('arrow')}</span></div>
    </div>`).join('');
  $('visBody').innerHTML = html;
}

// Installer downloads: totals, where the downloaders came from, recent list.
// A download is matched to its visit by session_id (added to the link by track.js).
function dlSection(ses) {
  let h = `<div class="vsec-t">⬇ ${esc(t('dTitle'))}</div>`;
  if (dlErr) return h + `<div class="empty">${esc(t('dNoTable'))}</div>`;
  if (!dlRows.length) return h + `<p class="vnote" style="margin-top:0">${esc(t('dEmpty'))}</p>`;
  const ok = dlRows.filter(d => d.result === 'ok'), failed = dlRows.length - ok.length;
  const byKey = new Map(ses.map(s => [s.key, s]));
  const src = d => { const s = d.session_id && byKey.get(d.session_id); return s ? s.source : t('vUnknown'); };
  const people = new Set(ok.map(d => d.visitor_id || d.id)).size;
  // one person clicking the same installer twice counts once in the lists
  const seen = new Set(), uniq = ok.filter(d => { const k = (d.visitor_id || d.id) + '|' + d.platform; if (seen.has(k)) return false; seen.add(k); return true; });
  h += `<p class="vnote" style="margin-top:0">${esc(t('dPeople', people))}${failed ? ' ' + esc(t('dFailedN', failed)) : ''}</p>`;
  if (ok.length) h += `<div class="vgrid">`
    + visList(t('dPlatform'), visTop(uniq, d => DL_PLATFORMS[d.platform] || d.platform || '?'))
    + visList(t('dSources'), visTop(uniq, src))
    + visList(t('dCountries'), visTop(uniq, d => d.country || ''), { fmt: r => esc(r.k ? `${countryName(r.k)} (${r.k})` : t('vUnknown')) })
    + visList(t('dCities'), visTop(uniq.filter(d => d.city), d => [d.city, d.country].filter(Boolean).join(', ')))
    + `</div>`;
  const loc = lang === 'mn' ? 'mn-MN' : 'en-GB';
  h += `<div class="vsec-t">${esc(t('dRecent'))}</div>` + dlRows.slice(0, 40).map(d => {
    const s = d.session_id && byKey.get(d.session_id);
    const when = new Date(d.created_at).toLocaleString(loc, { month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', hour12: false });
    const place = visPlace(d);
    return `<div class="vsess ${s ? '' : 'nolink'}" ${s ? `data-sk="${esc(s.key)}" role="button" tabindex="0" title="${esc(t('vDetails'))}"` : ''}>
      <div class="w">${esc(when)}</div>
      <div title="${esc(place)}">${esc(place)}<span class="sub">${esc(s ? s.source : t('dNoVisit'))}</span></div>
      <div>${esc(d.device ? t(d.device) : '')}<span class="sub">${esc([d.browser, d.os].filter(Boolean).join(' · '))}</span></div>
      <div class="pp"><span class="dlb">⬇</span>${esc(dlPlatform(d))}${d.from_path ? `<span class="sub">${esc(t('dOnPage'))}: ${esc(((VIS_PAGES[lang] || VIS_PAGES.en)[(d.from_path || '/').split('?')[0]]) || d.from_path)}</span>` : ''}</div>
      <div class="d ${d.result === 'ok' ? '' : 'bad'}">${d.result === 'ok' ? 'OK' : esc(t('dFailed'))}</div>
      <div class="go"><span class="btn sm" ${s ? '' : 'style="visibility:hidden"'}>${esc(t('vDetails'))} ${icon('arrow')}</span></div>
    </div>`;
  }).join('');
  return h;
}

let visSes = [];
function openVisit(key) {
  const sv = visSes.find(x => x.key === key); if (!sv) return;
  const loc = lang === 'mn' ? 'mn-MN' : 'en-GB';
  const tm = d => d.toLocaleTimeString(loc, { hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: false });
  const day = sv.start.toLocaleDateString(loc, { year: 'numeric', month: '2-digit', day: '2-digit' });
  const visits = visSes.filter(x => x.visitor === sv.visitor).length;
  const dls = dlRows.filter(d => d.session_id === sv.key && d.result === 'ok');
  const kv = (k, v) => v ? `<div class="vk"><span>${esc(t(k))}</span><b>${v}</b></div>` : '';
  const refLink = sv.ref ? `<a href="${esc(sv.ref)}" target="_blank" rel="noopener noreferrer">${esc(sv.ref)}</a>` : '';
  const place = [sv.city, sv.region && sv.region !== sv.city && !/^\d+$/.test(sv.region) ? sv.region : '', sv.country ? `${countryName(sv.country)} (${sv.country})` : ''].filter(Boolean).join(', ');
  $('visDlgBody').innerHTML = `
    <div class="vk-grid">
      ${kv('vWhen', esc(`${day} · ${tm(sv.start)} – ${tm(sv.last)}`))}
      ${kv('vTotal', esc(fmtDur(sv.dur)) + ' · ' + esc(t('vPagesN', sv.rows.length)))}
      ${kv('vPlace', esc(place || t('vUnknown')))}
      ${kv('vFrom', esc(sv.source))}
      ${kv('vRefUrl', refLink)}
      ${kv('vCampaign', esc(sv.utm))}
      ${kv('vDevice', esc([sv.device ? t(sv.device) : '', sv.browser, sv.os].filter(Boolean).join(' · ')))}
      ${kv('vScreen', esc(sv.screen))}
      ${kv('vLang', esc((sv.lang || '').toUpperCase()))}
      ${kv('vVisitor', esc(t('vVisitorN', visits)))}
      ${kv('dInSession', dls.map(d => esc(`${tm(new Date(d.created_at))} · ${dlPlatform(d)}`)).join('<br>'))}
    </div>
    <div class="vsec-t">${esc(t('vPagesSeen'))}</div>
    <div class="vpages">
      <div class="vp vp-h"><span>${esc(t('vColTime'))}</span><span>${esc(t('vColPage'))}</span><span>${esc(t('vColStay'))}</span><span>${esc(t('vColScroll'))}</span></div>
      ${sv.rows.map((r, i) => {
        const p = r.path || '/', url = location.origin + p;
        return `<div class="vp"><span class="w">${esc(tm(new Date(r.created_at)))}</span>
          <span class="pg"><b>${i + 1}. ${esc(pageName(p.split('?')[0]))}</b><a href="${esc(url)}" target="_blank" rel="noopener">${esc(url)}</a>${r.title ? `<small>${esc(r.title)}</small>` : ''}</span>
          <span class="d">${esc(fmtDur(r.duration_sec))}</span><span class="d">${r.max_scroll != null ? esc(r.max_scroll + '%') : '—'}</span></div>`;
      }).join('')}
    </div>`;
  $('visDlgT').textContent = t('vSession');
  const dlg = $('visDlg');
  if (!dlg.open) dlg.showModal();
  dlg.scrollTop = 0;
}
$('visBody').addEventListener('click', e => { const r = e.target.closest('[data-sk]'); if (r) openVisit(r.dataset.sk); });
$('visBody').addEventListener('keydown', e => { if ((e.key === 'Enter' || e.key === ' ') && e.target.dataset && e.target.dataset.sk) { e.preventDefault(); openVisit(e.target.dataset.sk); } });
$('visDlg').addEventListener('click', e => { if (e.target === $('visDlg') || e.target.closest('[data-close]')) $('visDlg').close(); });

// ── App usage (app_sessions: one row per app run, written by /api/app-ping) ──
const APP_RANGES = [['7', 'r7'], ['30', 'r30'], ['90', 'r90'], ['all', 'rAll']];
let appRange = '30', appRows = null, appErr = null, appTrunc = false, appLidMap = new Map();

function renderAppRange() {
  $('appRange').innerHTML = APP_RANGES.map(([v, k]) => `<button data-r="${v}" class="${v === appRange ? 'on' : ''}">${esc(t(k))}</button>`).join('');
}
$('appRange').addEventListener('click', e => {
  const b = e.target.closest('[data-r]'); if (!b || b.dataset.r === appRange) return;
  appRange = b.dataset.r; loadApp();
});

// license id = first 16 hex of sha256(signature), same as the app's licenseId()
async function lidOf(token) {
  try {
    const sig = decodeTok(token).sig; if (!sig) return null;
    const h = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(String(sig)));
    return [...new Uint8Array(h)].map(b => b.toString(16).padStart(2, '0')).join('').slice(0, 16).toUpperCase();
  } catch (_) { return null; }
}
async function buildLidMap() {
  const m = new Map();
  await Promise.all((hist || []).map(async h => { if (h.generated_key) { const id = await lidOf(h.generated_key); if (id) m.set(id, h); } }));
  appLidMap = m;
}

async function loadApp() {
  renderAppRange();
  $('appBody').innerHTML = `<div class="empty">${esc(t('vLoading'))}</div>`;
  const rows = []; appErr = null; appTrunc = false;
  for (let from = 0; from < VIS_MAX; from += 1000) {
    let q = sb.from('app_sessions').select('*').order('started_at', { ascending: false }).range(from, from + 999);
    if (appRange !== 'all') { const d = new Date(); d.setHours(0, 0, 0, 0); d.setDate(d.getDate() - (Number(appRange) - 1)); q = q.gte('started_at', d.toISOString()); }
    const { data, error } = await q;
    if (error) { appErr = error.message; break; }
    rows.push(...(data || []));
    if (!data || data.length < 1000) break;
    if (from + 1000 >= VIS_MAX) appTrunc = true;
  }
  appRows = appErr ? null : rows;
  if (!hist.length) await loadHistory();
  await buildLidMap();
  renderApp();
}

const sum = (a, f) => a.reduce((n, x) => n + (Number(f(x)) || 0), 0);
const fmtHours = s => { s = Math.round(s || 0); if (s < 3600) return fmtDur(s); const h = s / 3600; return (h < 10 ? h.toFixed(1) : Math.round(h)) + (lang === 'mn' ? ' цаг' : ' h'); };
const fmtBytes = b => { b = Number(b) || 0; if (b < 1048576) return Math.round(b / 1024) + ' KB'; if (b < 1073741824) return Math.round(b / 1048576) + ' MB'; return (b / 1073741824).toFixed(1) + ' GB'; };
const appPlace = r => [r.city, r.country ? countryName(r.country) : ''].filter(Boolean).join(', ') || t('vUnknown');
const appWhen = d => new Date(d).toLocaleString(lang === 'mn' ? 'mn-MN' : 'en-GB', { year: '2-digit', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', hour12: false });
function licLabel(lid, r) {
  const h = lid && appLidMap.get(lid);
  if (h) return h.type === 'lic' ? (h.event_name || '.lic') : (h.organization || 'License key');
  if (r && r.license_type === 'lic' && r.license_event) return r.license_event;
  if (!lid) return t('aNoLic');
  return (r && r.license_type === 'key' ? 'Key' : '.lic') + ' · ' + lid.slice(0, 6);
}
function licSub(lid, r) {
  const h = lid && appLidMap.get(lid);
  const parts = [];
  if (h) { if (h.type === 'lic' && h.organization) parts.push(h.organization); parts.push(`${h.start_date} → ${h.end_date}`); }
  else if (r && r.license_start) parts.push(`${r.license_start} → ${r.license_end}`);
  return parts.join(' · ');
}
function groupBy(rows, key) {
  const m = new Map();
  rows.forEach(r => { const k = key(r) ?? ''; if (!m.has(k)) m.set(k, []); m.get(k).push(r); });
  return m;
}
function usageTotals(rs) {
  return {
    runs: rs.length, devices: new Set(rs.map(r => r.device_id)).size,
    uptime: sum(rs, r => r.uptime_sec), recSec: sum(rs, r => r.rec_sec), recBytes: sum(rs, r => r.rec_bytes),
    recordings: sum(rs, r => r.recordings), recPress: sum(rs, r => r.rec_sessions),
    replays: sum(rs, r => r.replays) + sum(rs, r => r.timeline_replays), tags: sum(rs, r => r.tags), exports: sum(rs, r => r.exports),
    last: rs.reduce((m, r) => Math.max(m, Date.parse(r.last_at || r.started_at) || 0), 0),
    first: rs.reduce((m, r) => Math.min(m, Date.parse(r.started_at) || Infinity), Infinity),
    places: [...new Set(rs.map(appPlace))],
  };
}
const pill = (txt, cls = 'dim') => `<span class="pill ${cls}">${esc(txt)}</span>`;

function renderApp() {
  if (!$('appBody') || !currentUser) return;
  renderAppRange();
  if (appErr) { $('appBody').innerHTML = `<div class="empty">${esc(t('vLoadFail'))}${esc(appErr)}<br><br>${esc(t('aNoTable'))}</div>`; return; }
  if (!appRows) return;
  const rows = appRows, tot = usageTotals(rows);
  const stat = (n, l) => `<div class="stat"><b>${n}</b><span>${esc(l)}</span></div>`;
  let html = `<div class="stats v5">${stat(tot.devices, t('aDevices'))}${stat(tot.runs, t('aRuns'))}${stat(fmtHours(tot.uptime), t('aUptime'))}`
    + `${stat(fmtHours(tot.recSec), t('aRecTime'))}${stat(tot.replays, t('aReplays'))}</div>`
    + `<p class="vnote">${esc(t('aNote'))}${appTrunc ? ' ' + esc(t('vTrunc', VIS_MAX)) : ''}</p>`;
  if (!rows.length) { $('appBody').innerHTML = html + `<div class="empty">${esc(t('aEmpty'))}</div>`; return; }

  // per license
  const byLic = [...groupBy(rows, r => r.license_id || '').entries()].map(([lid, rs]) => ({ lid, rs, u: usageTotals(rs) }))
    .sort((a, b) => b.u.last - a.u.last);
  html += `<div class="vsec-t">${esc(t('aByLicense'))}</div>` + byLic.map(x => {
    const r0 = x.rs[0], multi = x.u.devices > 1;
    return `<div class="arow" data-alic="${esc(x.lid)}" role="button" tabindex="0">
      <div class="a-main"><b>${esc(licLabel(x.lid, r0))}</b><span class="sub">${esc(licSub(x.lid, r0))}</span></div>
      <div>${pill(r0.license_type === 'key' ? 'KEY' : r0.license_type === 'lic' ? '.LIC' : '—', r0.license_type === 'key' ? 'key' : 'lic')}</div>
      <div class="a-num ${multi ? 'hot' : ''}"><b>${x.u.devices}</b><span class="sub">${esc(t('aDevShort'))}</span></div>
      <div class="a-num"><b>${x.u.runs}</b><span class="sub">${esc(t('aRunsShort'))}</span></div>
      <div class="a-num"><b>${esc(fmtHours(x.u.uptime))}</b><span class="sub">${esc(t('aUsedShort'))}</span></div>
      <div class="a-num"><b>${esc(fmtHours(x.u.recSec))}</b><span class="sub">${esc(t('aRecShort'))}</span></div>
      <div class="a-place" title="${esc(x.u.places.join(' · '))}">${esc(x.u.places.slice(0, 2).join(' · '))}<span class="sub">${esc(appWhen(x.u.last))}</span></div>
      <div class="go"><span class="btn sm">${esc(t('vDetails'))} ${icon('arrow')}</span></div>
    </div>`;
  }).join('');

  // per device
  const byDev = [...groupBy(rows, r => r.device_id || '?').entries()].map(([dev, rs]) => ({ dev, rs, u: usageTotals(rs) }))
    .sort((a, b) => b.u.last - a.u.last);
  html += `<div class="vsec-t">${esc(t('aByDevice'))}</div>` + byDev.map(x => {
    const r0 = x.rs[0];   // newest run
    return `<div class="arow" data-adev="${esc(x.dev)}" role="button" tabindex="0">
      <div class="a-main"><b class="mono">${esc(x.dev)}</b><span class="sub">${esc(licLabel(r0.license_id, r0))}</span></div>
      <div>${pill('v' + (r0.version || '?'))}</div>
      <div class="a-num"><b>${x.u.runs}</b><span class="sub">${esc(t('aRunsShort'))}</span></div>
      <div class="a-num"><b>${esc(fmtHours(x.u.uptime))}</b><span class="sub">${esc(t('aUsedShort'))}</span></div>
      <div class="a-num"><b>${esc(fmtHours(x.u.recSec))}</b><span class="sub">${esc(t('aRecShort'))}</span></div>
      <div class="a-num"><b>${x.u.replays}</b><span class="sub">replay</span></div>
      <div class="a-place">${esc(appPlace(r0))}<span class="sub">${esc([r0.os, appWhen(x.u.last)].filter(Boolean).join(' · '))}</span></div>
      <div class="go"><span class="btn sm">${esc(t('vDetails'))} ${icon('arrow')}</span></div>
    </div>`;
  }).join('');

  // breakdowns (by device, newest run)
  const latest = byDev.map(x => x.rs[0]);
  html += `<div class="vgrid" style="margin-top:18px">`
    + visList(t('aVersions'), visTop(latest, r => 'v' + (r.version || '?')))
    + visList(t('vCountries'), visTop(latest, r => r.country || ''), { fmt: r => esc(r.k ? `${countryName(r.k)} (${r.k})` : t('vUnknown')) })
    + visList(t('vCities'), visTop(latest.filter(r => r.city), r => [r.city, r.country].filter(Boolean).join(', ')))
    + visList(t('vOs'), visTop(latest, r => r.os || t('vUnknown')))
    + `</div>`;
  $('appBody').innerHTML = html;
}

function runsTable(rs) {
  return `<div class="vpages aruns">
    <div class="vp ar vp-h ar-h"><span>${esc(t('aColStart'))}</span><span>${esc(t('aColWhere'))}</span><span>${esc(t('aColUsed'))}</span><span>${esc(t('aColRec'))}</span><span>Replay</span><span>${esc(t('aColOther'))}</span></div>
    ${rs.map(r => {
      const extra = [r.tags ? `${r.tags} tag` : '', r.exports ? `${r.exports} export` : '', r.players ? `${r.players} ${t('aPlayer')}` : '',
        r.ipcams ? `${r.ipcams} IP cam` : '', r.remote ? 'iPad' : '', r.monitor ? t('aMonitor') : '', r.lic_installs ? t('aLicInst') : ''].filter(Boolean).join(' · ');
      return `<div class="vp ar"><span class="w">${esc(appWhen(r.started_at))}${r.ended ? '' : ` <i class="dot" title="${esc(t('aOpen'))}"></i>`}<small>${esc(r.device_id || '')} · v${esc(r.version || '?')}</small></span>
        <span>${esc(appPlace(r))}<small>${esc([r.os, r.os_version].filter(Boolean).join(' '))}</small></span>
        <span class="d">${esc(fmtDur(r.uptime_sec))}</span>
        <span class="d">${esc(fmtDur(r.rec_sec))}<small>${r.recordings ? `${r.recordings} · ${esc(fmtBytes(r.rec_bytes))}` : ''}${r.max_cams ? ` · ${r.max_cams} cam` : ''}</small></span>
        <span class="d">${(r.replays || 0) + (r.timeline_replays || 0)}</span>
        <span class="x">${esc(extra || '—')}</span></div>`;
    }).join('')}
  </div>`;
}
function openAppDlg(title, body) {
  $('visDlgT').textContent = title;
  $('visDlgBody').innerHTML = body;
  const dlg = $('visDlg'); if (!dlg.open) dlg.showModal(); dlg.scrollTop = 0;
}
function openLicense(lid) {
  const rs = appRows.filter(r => (r.license_id || '') === lid); if (!rs.length) return;
  const r0 = rs[0], h = lid && appLidMap.get(lid), u = usageTotals(rs);
  const kv = (k, v) => v ? `<div class="vk"><span>${esc(t(k))}</span><b>${v}</b></div>` : '';
  const devs = [...groupBy(rs, r => r.device_id || '?').entries()].map(([dev, d]) => ({ dev, d, u: usageTotals(d) })).sort((a, b) => b.u.last - a.u.last);
  openAppDlg(licLabel(lid, r0), `
    <div class="vk-grid">
      ${kv('aLicType', esc(r0.license_type === 'key' ? 'License key' : r0.license_type === 'lic' ? '.lic' : '—') + (lid ? ` · <i class="mono" style="font-style:normal">${esc(lid)}</i>` : ''))}
      ${kv('aLicDates', esc(h ? `${h.start_date} → ${h.end_date}` : r0.license_start ? `${r0.license_start} → ${r0.license_end}` : ''))}
      ${kv('org', esc(h && h.organization))}
      ${kv('phone', esc(h && h.phone))}
      ${kv('aDevices', `${u.devices}${u.devices > 1 ? ` — <em style="color:var(--amber);font-style:normal">${esc(t('aMulti'))}</em>` : ''}`)}
      ${kv('aRuns', esc(`${u.runs} · ${appWhen(u.first)} → ${appWhen(u.last)}`))}
      ${kv('aUptime', esc(fmtHours(u.uptime)))}
      ${kv('aRecTime', esc(`${fmtHours(u.recSec)} · ${u.recordings} · ${fmtBytes(u.recBytes)}`))}
      ${kv('aReplays', esc(`${u.replays} · ${u.tags} tag · ${u.exports} export`))}
      ${kv('aPlaces', esc(u.places.join(' · ')))}
    </div>
    <div class="vsec-t">${esc(t('aDevicesOfLic'))}</div>
    <div class="vpages">${devs.map(x => `<div class="vp adev-row" data-adev="${esc(x.dev)}"><span class="pg"><b class="mono">${esc(x.dev)}</b><small>${esc(x.u.places.join(' · '))} · v${esc(x.d[0].version || '?')} · ${esc(x.d[0].os || '')}</small></span>
      <span class="d">${x.u.runs}<small>${esc(t('aRunsShort'))}</small></span><span class="d">${esc(fmtHours(x.u.uptime))}<small>${esc(t('aUsedShort'))}</small></span><span class="d">${esc(appWhen(x.u.last))}<small>${esc(t('aLast'))}</small></span></div>`).join('')}</div>
    <div class="vsec-t">${esc(t('aRunsList'))}</div>${runsTable(rs.slice(0, 200))}`);
}
function openDevice(dev) {
  const rs = appRows.filter(r => (r.device_id || '?') === dev); if (!rs.length) return;
  const r0 = rs[0], u = usageTotals(rs);
  const kv = (k, v) => v ? `<div class="vk"><span>${esc(t(k))}</span><b>${v}</b></div>` : '';
  const lics = [...new Set(rs.map(r => r.license_id || ''))].map(l => esc(licLabel(l, rs.find(r => (r.license_id || '') === l)))).join(' · ');
  openAppDlg(`${t('aDevice')} ${dev}`, `
    <div class="vk-grid">
      ${kv('aLicenses', lics)}
      ${kv('aPlaces', esc(u.places.join(' · ')))}
      ${kv('vDevice', esc([r0.os, r0.os_version, r0.arch, r0.cpus ? `${r0.cpus} CPU` : '', r0.ram_gb ? `${r0.ram_gb} GB RAM` : ''].filter(Boolean).join(' · ')))}
      ${kv('aVersion', esc('v' + (r0.version || '?')))}
      ${kv('aRuns', esc(`${u.runs} · ${appWhen(u.first)} → ${appWhen(u.last)}`))}
      ${kv('aUptime', esc(fmtHours(u.uptime)))}
      ${kv('aRecTime', esc(`${fmtHours(u.recSec)} · ${u.recordings} · ${fmtBytes(u.recBytes)}`))}
      ${kv('aReplays', esc(`${u.replays} · ${u.tags} tag · ${u.exports} export`))}
      ${kv('aTz', esc([r0.tz, r0.locale].filter(Boolean).join(' · ')))}
    </div>
    <div class="vsec-t">${esc(t('aRunsList'))}</div>${runsTable(rs.slice(0, 300))}`);
}
$('appBody').addEventListener('click', e => {
  const l = e.target.closest('[data-alic]'); if (l) return openLicense(l.dataset.alic);
  const d = e.target.closest('[data-adev]'); if (d) return openDevice(d.dataset.adev);
});
$('appBody').addEventListener('keydown', e => {
  if (e.key !== 'Enter' && e.key !== ' ') return;
  const el = e.target; if (!el.dataset) return;
  if (el.dataset.alic != null) { e.preventDefault(); openLicense(el.dataset.alic); }
  else if (el.dataset.adev != null) { e.preventDefault(); openDevice(el.dataset.adev); }
});
$('visDlgBody').addEventListener('click', e => { const d = e.target.closest('.adev-row[data-adev]'); if (d) openDevice(d.dataset.adev); });

// ── Verify (same rules as license.js verifyLic / verifyKey) ──
let pubKeyP = null;
function pubKey() {
  if (!pubKeyP) {
    const der = Uint8Array.from(atob(NR_PUBLIC_SPKI_B64), c => c.charCodeAt(0));
    pubKeyP = crypto.subtle.importKey('spki', der, { name: 'Ed25519' }, false, ['verify']);
  }
  return pubKeyP;
}
async function edVerify(str, sigB64) {
  try {
    const sig = Uint8Array.from(atob(sigB64), c => c.charCodeAt(0));
    return await crypto.subtle.verify({ name: 'Ed25519' }, await pubKey(), sig, new TextEncoder().encode(str));
  } catch (_) { return false; }
}
const normFeats = f => [...new Set(Array.isArray(f) && f.length ? f : ['competition'])].filter(x => ALL_FEATURES.includes(x)).sort();
const normCams = c => { const n = Number(c); return Number.isFinite(n) && n > 0 ? Math.floor(n) : null; };
function decodeTok(s) {
  const bin = atob(s.replace(/\s+/g, ''));
  return JSON.parse(new TextDecoder().decode(Uint8Array.from(bin, c => c.charCodeAt(0))));
}
function payloadFor(prefix, o) {
  const hasF = Array.isArray(o.features), hasC = Object.prototype.hasOwnProperty.call(o, 'maxCameras');
  const f = hasF ? normFeats(o.features) : ['competition'], c = hasC ? normCams(o.maxCameras) : null;
  const p = hasC ? `${prefix}|${f.join(',')}|${c ?? ''}` : hasF ? `${prefix}|${f.join(',')}` : prefix;
  return { p, f, c };
}

let vTimer;
async function runVerify() {
  const out = $('vRes'), raw = $('vText').value.trim();
  if (!raw) { out.innerHTML = ''; return; }
  const box = (cls, msg) => `<div class="big-st ${cls}">${icon(cls === 'ok' ? 'check' : 'shield')}<span>${esc(msg)}</span></div>`;
  if (!crypto.subtle) { out.innerHTML = box('bad', t('vNoCrypto')); return; }
  let o;
  try { o = decodeTok(raw); } catch (_) { out.innerHTML = box('bad', t('vParse')); return; }
  if (!o || !o.sig || !isYmd(o.start) || !isYmd(o.end)) { out.innerHTML = box('bad', t('vParse')); return; }
  const isLic = typeof o.event === 'string';
  let ok = false, f, c, note = '';
  try { await pubKey(); } catch (_) { out.innerHTML = box('bad', t('vNoCrypto')); return; }
  if (isLic) {
    if (!isYmd(o.issued)) { out.innerHTML = box('bad', t('vParse')); return; }
    ({ f, c } = payloadFor('', o));
    const r = payloadFor(`${o.event}|${o.start}|${o.end}|${o.issued}`, o);
    ok = await edVerify(r.p, o.sig);
  } else {
    let hw = normHwid($('vHwid').value);
    if (hw.length !== 16) {
      const h = hist.find(x => x.generated_key && x.generated_key.replace(/\s+/g, '') === raw.replace(/\s+/g, ''));
      if (h && h.hwid) { hw = h.hwid; $('vHwid').value = hw; note = t('vFromHist'); }
    }
    ({ f, c } = payloadFor('', o));
    if (hw.length === 16) ok = await edVerify(payloadFor(`${hw}|${o.start}|${o.end}`, o).p, o.sig);
    else { out.innerHTML = box('warn', t('vNeedHwid')) + details(); return; }
    if (!ok) { out.innerHTML = box('bad', t('vWrongHwid') + ' / ' + t('vBad')) + details(); return; }
  }
  function details() {
    const rows = [[t('vType'), isLic ? '.lic' : 'License Key'], ...(isLic ? [[t('vEvent'), o.event], [t('vIssued'), o.issued]] : []),
      [t('period'), `${o.start} → ${o.end}`], [t('rights'), (f || normFeats(o.features)).join(' + ')], [t('cameras'), (c ?? normCams(o.maxCameras)) ?? '∞']];
    return `<dl class="kv">${rows.map(([k, v]) => `<dt>${esc(k)}</dt><dd>${esc(v)}</dd>`).join('')}</dl>${note ? `<div class="hint">${esc(note)}</div>` : ''}`;
  }
  if (!ok) { out.innerHTML = box('bad', t('vBad')) + details(); return; }
  const st = licStatus(o.start, o.end);
  out.innerHTML = (st.k === 'expired' ? box('warn', t('vExpired', o.end)) : st.k === 'future' ? box('warn', t('vFuture', o.start)) : box('ok', t('vOk'))) + details();
}
$('vText').addEventListener('input', () => { clearTimeout(vTimer); vTimer = setTimeout(runVerify, 150); });
$('vHwid').addEventListener('input', () => { $('vHwid').value = normHwid($('vHwid').value).slice(0, 16); runVerify(); });
async function readLicFile(file) { if (!file) return; $('vText').value = (await file.text()).trim(); runVerify(); }
$('vFile').addEventListener('change', e => readLicFile(e.target.files[0]));
const drop = $('drop');
['dragenter', 'dragover'].forEach(ev => drop.addEventListener(ev, e => { e.preventDefault(); drop.classList.add('over'); }));
['dragleave', 'drop'].forEach(ev => drop.addEventListener(ev, e => { e.preventDefault(); drop.classList.remove('over'); }));
drop.addEventListener('drop', e => readLicFile(e.dataTransfer.files[0]));

// ── Toast ──
let toastT;
function toast(msg) { const el = $('toast'); el.textContent = msg; el.classList.add('show'); clearTimeout(toastT); toastT = setTimeout(() => el.classList.remove('show'), 2600); }

applyLang();
