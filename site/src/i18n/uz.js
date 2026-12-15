// Uzbek strings of the page. Keys are the same in ru.js, en.js and uz.js; selftest.js checks that.
import { CANONICAL_URL } from '../config.js?v=4.7.1';

export default {
  // The words of the family chrome (the bar's menus, the skip link), as s.morgunov.tech says them.
  chrome: { skip: 'Asosiy kontentga o‘tish', changeLanguage: 'tilni o‘zgartirish', changeTheme: 'Mavzuni o‘zgartirish' },
  theme: { modes: { light: 'Yorug‘', dark: 'Qorong‘i', auto: 'Avto', 'high-contrast': 'Yuqori kontrast' } },
  meta: {
    title: 'Fingerprint — sayt ochilayotganda kim nimalarni bilib oladi',
    description: 'Noutbukni yoqishdan tortib saytni ochguncha bo‘lgan olti qadam: har bir qadamda real ma’lumotlaringiz asosida siz haqingizda kim va nimalar ma’lum bo‘lishi va bu vaziyatda nima qilish kerakligi.'
  },
  introTitle: 'Saytni ochayotganingizda siz haqingizda kim va nimalar ma’lum bo‘ladi?',
  introRichHtml: /* html */`
      <section class="fp-section" lang="uz" aria-labelledby="introTitle">
        <p>Noutbukni yoqishingiz va sahifa ochilishi oralig‘ida bir nechta kompaniya siz haqingizda ma’lumot olib ulguradi. Bu sahifa real ma’lumotlaringiz asosida butun yo‘lni qadamma-qadam ko‘rsatib beradi: quyida keltirilgan hamma narsani brauzer hozirgina ushbu saytga taqdim etdi. O‘zingiz tugmalar orqali ishga tushirgan amallardan (3 va 6-qadamlar hamda tashqi xizmatlar bilan tekshirishlar) tashqari hech bir ma’lumot hech qayerga yuborilmaydi.</p>
        <details>
          <summary class="intro-more">Sahifa ma’lumotlar bilan qanday ishlaydi</summary>
          <p>Barcha hisob-kitoblar brauzeringizda bajariladi va hech qayerga yuklanmaydi; hech bir begona xizmat buni ko‘rmaydi. Xizmat bepul, reklamasiz va ro‘yxatdan o‘tishni talab qilmaydi. Shunday bo‘lsa-da, tarmoqqa nimalar uzatiladi:</p>
          <ul class="fp-list">
            <li>Sahifa ochilganda — Cloudflare’dagi serverimizga umumiy statistika bo‘yicha so‘rov yuboriladi. Har qanday server kabi, u ham IP-manzilingiz va brauzeringizni ko‘radi.</li>
            <li>3-qadamdagi tugma bosilganda — serverimizga so‘rovlar yuboriladi. U IP-manzilingiz, provayderingiz va sarlavhalaringizni ko‘rsatadi hamda IP-manzilni ipquery.io (zaxiradagisi — ipinfo.io) va Google DNS orqali tekshiradi. Hisobot sizning IP-manzilingiz ostida bir soat davomida saqlanadi; anonim statistikaga (brauzer, OT, mamlakat) IP kiritilmaydi. Agar serverimiz ishlamay qolsa, brauzer ommaviy IP-xizmatlariga to‘g‘ridan-to‘g‘ri murojaat qiladi (ipapi.co, freeipapi.com, ipify.org, myip.com).</li>
            <li>morgunov.tech dizayn tizimining shriftlari va uslublar jadvali — muallifning s.morgunov.tech saytidan olinadi: har qanday server kabi u ham IP-manzilingiz va brauzeringizni ko‘radi, biroq cookie o‘rnatmaydi va tahlil (analitika) olib bormaydi. Bu so‘rovlar raqamli iz (barmoq izi) haqida hech qanday ma’lumot tashimaydi.</li>
            <li>6-qadamdagi «Belgi qoldirish» tugmasi bosilganda — ularning qaysi biri cookie tozalanishidan omon qolishini ko‘rsatish uchun brauzeringizning beshta joyiga bir sutkaga bittadan tasodifiy son yoziladi. U hech qayerga yuborilmaydi: faqat belgisi bor cookie har qanday cookie kabi ushbu sayt serveriga so‘rovlar bilan birga boradi, xolos; server esa uni o‘qimaydi ham, saqlamaydi ham.</li>
            <li>6-qadamdan so‘ng tashqi xizmatlar bilan tekshirish blokidagi «Ha, ishga tushirish» tugmasi bosilganda — ipleak.net (DNS sizib chiqishini tekshirish, AirVPN xizmati), ipify (IPv6) va Cloudflare’ning STUN-serveriga (WebRTC) so‘rovlar yuboriladi. Ular IP-manzilingiz va brauzeringizni, ipleak.net esa bundan tashqari DNS-serverlaringiz manzillarini ham ko‘radi. Tugma bosilguniga qadar sahifa ularga murojaat qilmaydi; rozilik saqlanib qolmaydi.</li>
          </ul>
        </details>
      </section>
    `,

  stepLabel: n => `6 tadan ${n}-qadam`,
  labels: {
    who: 'Kim bilib oladi?',
    measured: 'Ayni damda o‘lchangan',
    afterCheck: '3-qadamdagi tekshiruvdan so‘ng ko‘rinadi',
    notVisible: 'Sahifadan buni bilib bo‘lmaydi: tizim shunday tuzilgan',
    how: 'Bu qanday ishlaydi',
    danger: 'Buning nimasi xavfli?',
    action: 'Nima qilish kerak',
    nothingToDo: 'Hech narsa qilish shart emas'
  },

  parties: {
    nobody: 'Hozircha hech kim',
    nobodyNote: 'lekin brauzer ushbu qurilma pasportini 6-qadamda har bir saytga ko‘rsatadi',
    osVendor: 'tizim ishlab chiqaruvchisi',
    distro: 'distributiv hamjamiyati',
    distroNote: 'telemetriya odatda yo‘q',
    isp: 'provayderingiz',
    ispUnknown: 'internet-provayderingiz',
    carrier: 'mobil operatoringiz',
    wifiOwner: 'Wi-Fi-router egasi',
    wifiOwnerNote: 'uy, ofis, kafe',
    everySite: 'har bir sayt',
    everySiteNote: 'IP-manzilingizni ko‘radi',
    browserVendor: 'brauzer ishlab chiqaruvchisi',
    extensions: 'kengaytmalaringiz',
    extensionsNote: 'sahifalar tarkibini ko‘radi',
    dns: 'DNS-server',
    dnsDefault: 'sukut bo‘yicha — provayder serveri',
    cloudflare: 'Cloudflare',
    cloudflareNote: 'ushbu sayt ishlayotgan tarmoq',
    siteOwner: 'sayt egasi',
    siteOwnerNote: 'bu yerda bu — morgunov.tech',
    adNetworks: 'reklama tarmoqlari va hisoblagichlar',
    adNetworksNote: 'bu sahifada ular yo‘q; odatdagi saytda 10 tadan 30 tagacha'
  },
  vendors: { apple: 'Apple', microsoft: 'Microsoft', google: 'Google', mozilla: 'Mozilla', brave: 'Brave Software', yandex: 'Yandex', opera: 'Opera', samsung: 'Samsung', vivaldi: 'Vivaldi', arc: 'The Browser Company' },

  rows: {
    device: 'Qurilma', screen: 'Ekran', gpu: 'Videokarta', memory: 'Xotira', cores: 'Protsessor', battery: 'Batareya', charging: ', quvvatlanmoqda',
    timezone: 'Vaqt mintaqasi', languages: 'Tizim tillari', localTime: 'Qurilmadagi vaqt',
    os: 'Tizim', vendor: 'Ishlab chiqaruvchi', arch: 'Arxitektura',
    ip: 'IP-manzilingiz', isp: 'Provayder', location: 'IP bo‘yicha joylashuvingiz', connection: 'Ulanish turi', vpn: 'VPN yoki proksi', ipTimezone: 'IP bo‘yicha vaqt mintaqasi',
    browser: 'Brauzer', blocker: 'Reklamani bloklovchi', dnt: 'Do Not Track', gpc: 'Global Privacy Control', permissions: 'Berilgan ruxsatlar', cookies: 'Cookies', storage: 'Sayt xotiralari',
    host: 'Bu sayt quyidagi orqali ishlaydi', tls: 'Shifrlash versiyasi (TLS)', http: 'HTTP protokoli', colo: 'Eng yaqin tarmoq tuguni',
    userAgent: 'User-Agent', acceptLanguage: 'Brauzer so‘ragan tillar', clientHints: 'Client Hints', headerOrder: 'So‘rovdagi sarlavhalar',
    canvas: 'Grafik barmoq izi (Canvas)', audio: 'Tovushli barmoq izi', webgl: 'Videokarta barmoq izi (WebGL)', fonts: 'Shriftlar', webrtc: 'WebRTC orqali IP-manzil sizib chiqishi', thirdParty: 'Ushbu sahifadagi begona resurslar',
    detected: 'aniqlandi', notDetected: 'aniqlanmadi', yes: 'ha', no: 'yo‘q', on: 'yoqilgan', off: 'o‘chirilgan', none: 'yo‘q', unknown: 'xabar qilinmaydi',
    leak: 'manzil ko‘rinadi', safe: 'aniqlanmadi', notChecked: 'tekshirilmagan', found: n => `topildi: ${n}`, mismatch: (ip, local) => `IP: ${ip}, qurilma: ${local}`, same: 'qurilmaga mos keladi',
    coresValue: n => `${n} ta yadro`, memoryValue: n => `≈${n} GB`,
    fontsFound: n => `${n} ta shrift`
  },
  connection: { residential: 'uy yoki ofis', mobile: 'mobil tarmoq', datacenter: 'ma’lumotlar markazi', vpn: 'VPN yoki proksi' },
  perms: { camera: 'kamera', microphone: 'mikrofon', geolocation: 'geolokatsiya' },
  deviceNames: {
    androidFlagship: 'Android smartfoni (flagman)', androidPhone: 'Android smartfoni', androidTablet: 'Android plansheti', androidDevice: 'Android qurilmasi',
    windowsWorkstation: 'kuchli Windows ishchi stansiyasi', windowsPowerful: 'kuchli Windows shaxsiy kompyuteri', windowsPc: 'Windows shaxsiy kompyuteri', windowsLaptop: 'Windows noutbuki', windowsBudget: 'arzon Windows shaxsiy kompyuteri', linux: 'Linux-tizim'
  },

  steps: {
    s1: {
      title: { laptop: 'Noutbukni ochdingiz', phone: 'Telefon qulfini ochdingiz', tablet: 'Planshetni oldingiz', desktop: 'Kompyuterni yoqdingiz' },
      subtitle: 'Hali internetga ulanmasdan oldin ham qurilma tavsiflangan bo‘ladi: modeli, ekrani, xotirasi, vaqt mintaqasi, tillari',
      how: 'Saytga ekran o‘lchami, yadrolar soni, xotira hajmi yoki vaqt mintaqasini o‘qish uchun ruxsat kerak emas: brauzer buni istalgan skriptga taqdim etadi. Alohida olganda bular mayda-chuydalar, lekin birgalikda — qurilmaning taniqli pasportini hosil qiladi.',
      danger: 'Qurilma pasporti texnikaning toifasi va narxini oshkor qiladi. Do‘konlar va bron qilish xizmatlari qimmatbaho qurilmalar egalariga yuqori narxlarni ko‘rsatishni bilishadi. Vaqt mintaqasi va tillar esa hatto IP-manzilsiz ham qayerda yashashingizni ko‘rsatib beradi.',
      action: 'Bu oddiy ma’lumotlar bo‘lib, ularni saytlar ishini buzmasdan yashirish imkonsiz. Bir narsani yodda tutish muhim: ular har bir saytga so‘rovsiz uzatiladi. Himoya esa 4-qadamdan boshlanadi.'
    },
    s2: {
      title: 'Operatsion tizim ishga tushdi',
      lead: (os, vendor) => (vendor ? `Sizda ${os} o‘rnatilgan. Uni ${vendor} ishlab chiqaradi va tizim ishga tushishi bilanoq internetga o‘zi mustaqil ulanadi.` : `Sizda ${os} o‘rnatilgan. Tizim ishga tushishi bilanoq internetga o‘zi mustaqil ulanadi.`),
      how: 'Tizim yangilanishlarni tekshiradi, vaqtni solishtiradi, Apple qurilmalarida ishga tushirilayotgan dasturlarning imzolarini tekshiradi, Microsoft va Google tizimlarida esa diagnostika ma’lumotlarini yuboradi. Ishlab chiqaruvchi qurilma yoqilganini, taxminan qayerdaligini (ko‘rinadigan Wi-Fi tarmoqlari orqali) va uning seriya raqamini bilib oladi.',
      danger: 'Bu to‘g‘ridan-to‘g‘ri kuzatish bo‘lmasa-da, ishlab chiqaruvchida aniq jurnal mavjud: qurilma qachon va qayerda tarmoqqa chiqqani qayd etiladi. Ushbu ma’lumotlar hukumat so‘roviga binoan taqdim etiladi va tizim buzib kirilganda sizib chiqishi mumkin.',
      action: {
        mac: 'Tizim sozlamalari → Maxfiylik va xavfsizlik → Tahlil va yaxshilash: «Apple’ga yuborish» bandini o‘chiring.',
        ios: 'Sozlamalar → Maxfiylik va xavfsizlik → Tahlil va yaxshilashlar: Hammasini o‘chiring.',
        windows: 'Parametrlar → Maxfiylik → Diagnostika va fikr-mulohazalar: Faqat majburiy ma’lumotlarni qoldiring.',
        android: 'Sozlamalar → Google → Barcha xizmatlar → Foydalanish va diagnostika: o‘chiring.',
        chromeos: 'Sozlamalar → Maxfiylik va xavfsizlik: Foydalanish ma’lumotlarini yuborishni o‘chiring.',
        linux: 'Odatda o‘chiradigan hech narsa yo‘q: ko‘pchilik distributivlar telemetriya ma’lumotlarini yubormaydi.',
        other: 'Tizim sozlamalaridan «Diagnostika» yoki «Tahlil» bo‘limini toping va ma’lumotlarni yuborishni o‘chiring.'
      }
    },
    s3: {
      title: { wifi: 'Wi-Fi tarmoqqa ulandingiz', cellular: 'Mobil operator orqali tarmoqqa ulandingiz', other: 'Internetga ulandingiz' },
      subtitle: 'Provayder tarmoqda ekanligingizni bilib oladi va siz tashrif buyuradigan barcha saytlar manzillarini ko‘radi',
      check: {
        button: 'Provayder nimalarni ko‘rishini bilib olish',
        note: 'Cloudflare’dagi serverimizga bitta so‘rov. U har qanday sayt kabi IP-manzilingiz va brauzer sarlavhalaringizni ko‘radi, ipquery.io va Google DNS orqali ushbu manzil kimga tegishli ekanini aniqlaydi va javobni sizga qaytaradi. IP bo‘yicha hisobot bizda bir soat davomida saqlanadi; anonim statistikaga IP-manzil kirmaydi.',
        loading: 'So‘ramoqdamiz...',
        recheck: 'Qayta tekshirish',
        failed: 'Server javob bermadi. Keyinroq qayta urining.'
      },
      how: 'Provayder sizga IP-manzil beradi va barcha trafikni o‘zidan o‘tkazadi. U himoyalangan sahifalar tarkibini o‘qimaydi, lekin sayt nomlarini ko‘ra oladi: buni DNS so‘rovlarida va har bir ulanish boshida (SNI maydoni) ko‘radi. Wi-Fi-router egasi ham aynan shu narsalarni ko‘radi.',
      danger: 'Manzillar jurnali oylar va yillar davomida saqlanadi: ko‘plab mamlakatlarda qonunchilik provayderlarga buni majburiy qilib qo‘ygan. IP-manzil orqali saytlar mamlakat va shaharni aniqlaydi, narxlarni va kontentning mavjudligini o‘zgartiradi, firibgarlikka qarshi (anti-frod) tizimlar esa turli saytlardagi harakatlaringizni bir-biri bilan bog‘laydi.',
      action: 'Loglarni saqlamaslik siyosati tasdiqlangan VPN (Mullvad, ProtonVPN) sayt manzillarini provayderdan yashiradi, biroq xuddi shu ishonchni endi VPN xizmatiga topshirishingizga to‘g‘ri keladi. Agar VPN yoqilgan bo‘lsa, o‘zingiz joylashgan vaqt mintaqasidagi mamlakat serverini tanlang: vaqtlar o‘rtasidagi farq saytlarga VPN-dan foydalanayotganingizni fosh qilib qo‘yadi.'
    },
    s4: {
      title: name => `Siz ${name}ni ochdingiz`,
      subtitle: 'Brauzer qurilmaning o‘ziga xos profili (pasporti)ga o‘z belgilarini va sozlamalarini ham qo‘shadi.',
      how: 'Brauzer ishlab chiquvchisi har qanday saytdan ko‘ra ko‘proq narsani ko‘ra oladi: agar sinxronizatsiya yoqilgan bo‘lsa — brauzer tarixini, shuningdek, Safe Browsing (Xavfsiz ko‘rish) xizmati orqali tekshiriladigan har bir manzilni. Kengaytmalar (kengaytirilgan dasturlar) esa o‘zlari ruxsat olgan sahifalarning kontentini ko‘radi. Saytlar sizning brauzeringiz versiyasini, sozlamalarini va berilgan ruxsatlarni ko‘ra oladi.',
      danger: 'Sayt kamera, mikrofon yoki geolokatsiyadan foydalanish ruxsatini qayta so‘ramasdan ishlatadi. Kamdan-kam ishlatiladigan brauzer, noodatiy kengaytmalar to‘plami yoki yoqilgan Do Not Track funksiyasi o‘z-o‘zidan sizni yanada sezilarli qiladi: chunki bunday sozlamalardan juda kamchilik foydalanadi.',
      action: {
        chrome: 'chrome://settings/content: kameralar, mikrofon va geolokatsiyaga berilgan ruxsatnomalarni ular kerak bo‘lmagan saytlardan qaytarib oling. Chrome Web Store do‘konidan uBlock Origin Lite kengaytmasini o‘rnating.',
        firefox: 'Sozlamalar → Maxfiylik va xavfsizlik → Kuchaytirilgan himoya: Qat’iy. uBlock Origin kengaytmasini o‘rnating. Global Privacy Control-ni yoqing: about:config → privacy.globalprivacycontrol.enabled → true.',
        brave: 'Shields allaqachon ishlamoqda. Sozlamalar → Shields → Barmoq izlarini bloklash: Qat’iy bo‘limini tekshiring. brave://settings/content orqali ortiqcha ruxsatlarni bekor qiling.',
        safari: 'Sozlamalar → Maxfiylik → “Saytlararo kuzatuvning oldini olish”. App Store-dan Safari uchun AdGuard-ni o‘rnating. Sayt ruxsatlari esa: Sozlamalar → Veb-saytlar bo‘limida.'
      }
    },
    s5: {
      title: 'Siz sayt manzilini kiritdingiz',
      subtitle: 'Sahifa ochilishidan oldin sayt nomi DNS-ga yuboriladi, brauzer esa o‘zini serverga tanishtiradi',
      how: 'Avval brauzer DNS-serverdan saytning IP-manzili qandayligini so‘raydi. Odatiy holda bu provayder serveri bo‘ladi va u har bir kiritilgan nomni yozib boradi. Keyin brauzer xavfsiz ulanishni ochadi: bunda tarkib shifrlangan bo‘ladi, biroq birinchi paketdagi sayt nomi ochiq qoladi (SNI), ulanish parametrlari (shifrlash versiyasi, shifrlar to‘plami) esa brauzerning yana bir belgisidir.',
      danger: 'DNS jurnali — bu qiziqishlar xaritasi. youtube.com, webmd.com, hh.ru, avito.ru/kvartiry kabi manzillar biror marta sahifaning o‘zini ochmasangiz ham, bir oqshomning o‘zidayoq siz haqingizda hamma narsani aytib beradi. Ayrim mamlakatlarda DNS jurnallaridan saytlarni bloklash uchun foydalaniladi.',
      action: 'HTTPS orqali DNS-ni yoqing: Chrome → Sozlamalar → Maxfiylik va xavfsizlik → Xavfsiz DNS; Firefox → Sozlamalar → Maxfiylik va xavfsizlik → HTTPS orqali DNS; Android → Sozlamalar → Tarmoq → Shaxsiy DNS; iOS — DoH profili. Shunda provayder DNS so‘rovlarini ko‘rmaydigan bo‘ladi. Ammo u SNI ichidagi sayt nomini baribir ko‘ra oladi: buni faqat VPN orqali berkitish mumkin.'
    },
    s6: {
      title: 'Sayt ochildi',
      subtitle: 'Server so‘rovni qabul qildi, sahifa skriptlarni ishga tushirdi: 1-5 qadamlardagi barcha ma’lumotlar endi sayt ixtiyorida',
      serverTitle: 'Skriptlar ishga tushirilgunga qadar server nimani qabul qildi?',
      scriptsTitle: 'Ushbu sahifa skriptlari nimalarni yig‘di?',
      baitTitle: 'Bloklovchini tekshirish',
      baitNote: 'Sahifadagi bloklovchilar yashiradigan klasslarga ega uchta xo‘rak (tuzoq) va ikkita brauzer signali. Hech narsa yuklanmayapti.',
      mark: {
        title: 'Superkuki testi: kuki (cookies) fayllari tozalanganidan keyin nima saqlanib qoladi?',
        intro: 'Belgi qoldirish uchun tugmani bosing: bitta tasodifiy son brauzerning birdaniga beshta joyida saqlanadi. Keyin ushbu saytning kuki (cookies) fayllarini odatdagidek tozalang, ushbu varaqqa qaytib, uni yangilang: sahifa sizni qaysi joylar hali ham eslab qolganini ko‘rsatadi.',
        button: 'Belgi qoldirish',
        remove: 'Belgini o‘chirish',
        stores: { cookie: 'Cookie', localStorage: 'localStorage', indexedDB: 'IndexedDB', cacheStorage: 'Cache Storage', httpCache: 'Brauzer keshi' },
        kept: id => `Eslab qolgan: ${id}`,
        keptVisit: 'Tashrifni eslaydi',
        gone: 'Unutdi',
        unavailable: 'Mavjud emas',
        // unknown: the places the page could not read; it never says they forgot.
        verdict: ({ cookie, kept, cacheKept, total, unknown = [] }) => {
          const tail = unknown.length ? ` Sahifa tekshira olmaydi: ${unknown.join(', ')} — belgi u yerda qolgan bo‘lishi mumkin.` : '';
          if (!kept.length) return `Sahifa tekshirishi mumkin bo‘lgan joylarning hech birida belgi saqlanmagan.${tail}`;
          if (cookie === 'kept' && kept.length === total) return `Belgi hamma joyda turibdi: siz hali hech narsani tozalamagansiz. Ushbu saytning cookie-fayllarini odatdagidek tozalang va sahifani yangilang.${tail}`;
          if (cookie === 'gone' && cacheKept && kept.length === 1) return `${unknown.length ? 'Sahifa tekshira oladigan kuki (cookie) fayllari va xotira tozalandi' : 'Saytning kuki (cookies) fayllari va xotirasi tozalandi'}, lekin brauzer keshi sizning bu yerga kirganingizni hali ham eslab turibdi. Treker faylning ETag qismida o‘z identifikatorini saqlaydi va undan cookie-faylni qayta tiklaydi. Sayt sizni butunlay unutishi uchun cookie-fayllar bilan birga uning keshdagi fayllarini ham tozalang.${tail}`;
          if (cookie === 'gone') return `Cookie endi yo‘q, lekin belgi hali ham saqlanmoqda: ${kept.join(', ')}. Treker identifikatorni u yerdan o‘qib olib, cookie-faylni sezdirmasdan joyiga qaytargan bo‘lardi — bu superkuki deb ataladi.${cacheKept ? ' Sayt sizni butunlay unutishi uchun kuki (cookies) bilan birga uning keshdagi fayllarini ham tozalang.' : ''}${tail}`;
          return `Belgi ${total} ta joydan ${kept.length} tasida saqlanmoqda: ${kept.join(', ')}.${tail}`;
        },
        allGone: 'Ushun brauzerning biror bir qismida ushbu sahifaning belgisi saqlanib qolmagan. Agar siz belgi qoldirgan bo‘lsangiz-u, keyin sayt ma’lumotlarini tozalagan bo‘lsangiz, hamma narsa o‘chib ketadi: bunday tozalashdan keyin superkukining yashirinishiga yo‘l qolmaydi.',
        note: 'Belgi — bu tasodifiy son va u qoldirilgan vaqt ko‘rsatkichidir. U brauzerda bir sutka davomida saqlanadi va hech qayerga yuborilmaydi: kuki (cookie) har qanday kuki kabi ushbu sayt serveriga yuboriladi, biroq server uni o‘qimaydi ham, saqlamaydi ham. Brauzer keshida esa shunchaki bo‘sh fayl — tashrif buyurilgani haqidagi fakt saqlanib qoladi. “Belgini o‘chirish” uni keshdan tashqari hamma joydan o‘chirib tashlaydi: hech qaysi veb-sahifa keshni tozalay olmaydi, ushbu sahifa esa bir sutkadan keyin o‘sha nusxani o‘qishni to‘xtatadi.',
        limits: 'Treker sizni aniqlaydigan son bilan ham aynan shunday yo‘l tutadi: siz bitta joyni tozalaganingizda, u sonni boshqa joydan o‘qib oladi va qaytadan yozib qo‘yadi. Kesh orqali esa bu son ETag faylidan yoki sizda ushbu saytning qaysi fayllari borligiga qarab o‘qiladi. Bu yerda HSTS va favicon bilan bog‘liq hiylalar tekshirilmaydi: chunki buning uchun o‘nlab subdomenlar va sizni qayta taniy oladigan server kerak bo‘ladi, brauzerlar esa ularning bir qismini allaqchaon cheklab qo‘ygan. Endilikda brauzerlar har bir sayt uchun alohida xotira va kesh ajratadi, shu sababli bunday belgi muayyan saytga o‘z sahifalarida sizni tanib olish imkonini beradi, biroq boshqa saytlarda sizni kuzatishga yo‘l qo‘ymaydi.'
      },
      how: 'Skriptlar ishga tushishidan oldinoq server User-Agent, tillar va sarlavhalar tartibini oladi. So‘ng skriptlar ko‘rinmas rasm chizadi va ovozsiz tovushni ijro etadi: natija videokarta hamda drayverlarga bog‘liq bo‘lib, sizda doim bir xil, boshqalarda esa turlicha chiqadi. Sayt sizni cookiesiz va tarix tozalangandan keyin ham ana shunday taniydi.',
      danger: 'Bitta reklama tarmog‘iga ega minglab saytlardagi ayni bir xil raqamli iz umumiy profilga aylanadi: qiziqishlar, xaridlar, yo‘nalishlar, salomatlik. Profil ma’lumot brokerlariga sotiladi, u tarmoqqa sizib chiqadi va o‘chirilmaydi.',
      action: {
        chrome: 'uBlock Origin Lite hisoblagichlarni bloklaydi. Chrome brauzeri raqamli izlardan himoya qilmaydi: nozik vazifalar uchun ikkinchi brauzer — Brave yoki Firefox tuting.',
        firefox: 'uBlock Origin va about:config → privacy.resistFingerprinting → true: shunda Firefox barcha saytlarga bir xil rasm uzata boshlaydi.',
        brave: 'Shields → Raqamli izlarni bloklash: Qat’iy. Brave Canvas va tovushga sun’iy shovqin qo‘shadi, natijada raqamli iz har bir saytda har xil bo‘ladi.',
        safari: 'Safari raqamli izlardan qisman o‘zi himoya qiladi. Hisoblagichlarga qarshi esa Safari uchun AdGuard qo‘shing.'
      }
    }
  },

  // Tests with third-party services after step 6 (thirdparty.js, walk.js): only on their button.
  thirdParty: {
    label: 'Ixtiyoriy',
    title: 'Tashqi xizmatlar orqali tekshirish',
    subtitle: 'VPNni chetlab o‘tuvchi uchta klassik sizib chiqish',
    lead: 'Yuqoridagilarning barchasini sahifa o‘zi aniqladi. Quyidagi uchta tekshiruvni esa bunday qilib bo‘lmaydi: nimalarni ko‘rganini aytib beradigan tashqi server kerak. Ular VPN ishlatuvchilar uchun muhim savolga javob beradi: kompyuteringiz VPNni chetlab o‘tib — DNS, IPv6 yoki WebRTC orqali sizni fosh qilib qo‘ymayaptimi?',
    servicesTitle: 'Sahifa kimdan so‘raydi',
    hosts: 'Manzillar',
    policy: 'Maxfiylik siyosati',
    services: {
      dns: { test: 'DNS sizib chiqishini tekshirish', sees: 'AirVPN kompaniyasining xizmati. Sizning IP-manzilingiz, brauzeringiz hamda siz uchun saytlarni qidirayotgan DNS-serverlar manzillarini ko‘radi. ipleak.net’ning o‘z siyosati yo‘q; AirVPN siyosatiga ko‘ra (havola yonginasida) IP-manzillar diskka yozilmaydi va faqat ishlash uchun zarur bo‘lgan vaqtda xotirada saqlanadi.' },
      ipv6: { test: 'IPv6’ni tekshirish', sees: 'IP-manzilingiz (IPv6 va IPv4) hamda brauzeringizni ko‘radi. Tashrif buyuruvchilar haqidagi ma’lumotlarni saqlab qolmasligini bildiradi.' },
      stun: { test: 'WebRTC’ni tekshirish', sees: 'Ushbu sahifa ham joylashtirilgan Cloudflare kompaniyasining STUN serveri. IP-manzilingizni ko‘radi va javob tariqasida aynan uni qaytaradi.' }
    },
    button: 'Ha, ishga tushirilsin',
    running: 'Tekshirilmoqda…',
    rerun: 'Qayta tekshirish',
    note: 'Tugma bosilmaguncha sahifa bu xizmatlarning birortasiga ham murojaat qilmaydi. Tugmani bosish — faqat bir martalik tekshiruvga berilgan rozilikdir: u hech qayerda saqlanmaydi, sahifa yangilangach, yana qaytadan ruxsat so‘raydi. So‘rovlar cookiesiz va ushbu sahifa manzilisiz yuboriladi.',
    waiting: 'Javob kutilmoqda…',
    limits: 'Bular mutlaq kafolat emas, balki shunchaki tekshiruv: xizmat adashishi, VPN esa turli tarmoqlarda turlicha ishlashi mumkin. Agar tekshiruvda sizib chiqish aniqlansa, VPN sozlamalarida sizib chiqishdan himoyani yoqing (u «kill switch», «IPv6’ni bloklash» yoki «shaxsiy DNS» deb nomlanadi) va qaytadan tekshirib ko‘ring.',
    tests: {
      dns: {
        title: 'DNS sizib chiqishi',
        yourIp: 'ipleak.net uchun manzilingiz',
        resolvers: 'Sayt manzillarini kim qidirdi',
        result: 'Xulosa',
        badge: { noAnswer: 'Xizmat javob bermadi', same: 'Sizib chiqish yo‘q', public: 'Sizib chiqish yo‘q', other: 'Tekshirib ko‘ring', leak: 'Sizib chiqishga o‘xshaydi' },
        verdict: ({ kind, yours, same = [], public: pub = [], other = [] }) => {
          if (kind === 'noAnswer') return 'Xizmat javob bermadi yoki brauzer sahifaning tekshiruv so‘rovlarini amalga oshirishiga yo‘l qo‘ymadi. Bu tekshiruv DNS sizib chiqishi haqida hech narsa ayta olmaydi.';
          if (kind === 'same') return `Sayt manzillarini siz internetga chiqayotgan tarmoqning o‘zi qidiradi${yours ? ` — ${yours}` : ''}. Agar VPN yoqilgan bo‘lsa, bu uning serverlari hisoblanadi va hech qanday sizib chiqish yo‘q. O‘chiq bo‘lsa, bu sizning provayderingiz: u 5-qadamdagi kabi qaysi saytlarni ochayotganingizni ko‘rib turadi.`;
          if (kind === 'public') return `Sayt manzillarini ommaviy DNS-servis qidirmoqda: ${pub.join(', ')}. Bu ma’lumot sizib chiqishi emas: brauzeringiz, operatsion tizimingiz yoki VPN shunday sozlangan. Ammo bu servis qaysi saytlarni ochayotganingizni ko‘rib turadi.`;
          if (kind === 'leak') return `VPN yoqilganga o‘xshaydi (3-qadam), ammo sayt manzillarini boshqa tarmoq qidirmoqda: ${other.join(', ')}. Agar bular VPN serverlaringiz bo‘lmay, uy provayderingiz bo‘lsa, bu DNS sizib chiqishidir: trafik VPN orqali o‘tayotgan bo‘lsa-da, u qaysi saytlarni ochayotganingizni ko‘rib turadi.`;
          const known = [...(same.length ? [yours ? `manzilingiz tarmog‘i (${yours})` : 'manzilingiz tarmog‘i'] : []), ...pub];
          const lead = known.length ? `${known.length > 1 ? known.join(' va ') : known[0]} dan tashqari, sayt manzillarini ${other.join(', ')} ham qidirmoqda.` : `Sayt manzillarini sizning manzilingiz tarmog‘i${yours ? ` (${yours})` : ''} emas, balki boshqa tarmoq qidirmoqda: ${other.join(', ')}.`;
          return `${lead} Agar VPN o‘chiq bo‘lsa, bu odatda provayder yoki routerning DNS-serverlari bo‘ladi va hammasi joyida. Agar VPN yoqilgan bo‘lsa — bu sizib chiqishdir: bu tarmoq VPNni chetlab o‘tib, qaysi saytlarni ochayotganingizni ko‘rib turadi.`;
        }
      },
      ipv6: {
        title: 'IPv6 sizib chiqishi',
        result: 'Xulosa',
        absent: 'yo‘q',
        badge: { noAnswer: 'Xizmat javob bermadi', none: 'IPv6 yo‘q', both: 'IPv6 bor', vpn: 'Tekshirib ko‘ring' },
        verdict: ({ kind, v6, v4 }) => {
          if (kind === 'noAnswer') return 'Xizmat na IPv6, na IPv4 orqali javob berdi. Sizda IPv6 bor-yo‘qligini bu tekshiruv aniqlay olmadi.';
          if (kind === 'none') return 'Sizda IPv6-manzil yo‘q, shuning uchun IPv6 orqali hech narsa sizib chiqmaydi: saytlar faqat IPv4-manzilni ko‘radi.';
          if (kind === 'vpn') return `VPN yoqilganga o‘xshaydi (3-qadam), ammo sizda ${v6} IPv6-manzili bor. Agar VPN IPv6-ni qo‘llab-quvvatlamasa, bu provayderingiz manzili hisoblanadi va IPv6 bilan ishlaydigan saytlar uni VPNni chetlab o‘tgan holda ko‘radi. VPNni o‘chirib, qayta tekshiring: agar manzil o‘zgarmasa, bu sizib chiqish demakdir — VPN sozlamalarida «IPv6 ni bloklash»ni yoqing yoki tarmoq sozlamalarida IPv6-ni o‘chirib qo‘ying.`;
          return `Sizda ikkita manzil bor: IPv6 ${v6} va IPv4 ${v4 || '—'}. IPv6 bilan ishlay oladigan saytlar birinchi manzilni ko‘radi. VPNsiz bu odatiy holat. VPNni yoqqaningizdan so‘ng yana bir bor tekshiring: IPv6-manzil o‘zgarishi yoki yo‘qolishi kerak. Agar u avvalgidek qolsa, demak VPN IPv6-trafikni o‘zidan o‘tkazmayapti.`;
        }
      },
      stun: {
        title: 'WebRTC sizib chiqishi',
        found: 'STUN ko‘rgan manzil',
        result: 'Xulosa',
        badge: { noAnswer: 'Xizmat javob bermadi', off: 'WebRTC o‘chirilgan', match: 'Sizib chiqish yo‘q', unchecked: 'Taqqoslashga hech narsa yo‘q', leak: 'Sizib chiqishga o‘xshaydi' },
        verdict: ({ kind, ips = [], seen = [] }) => {
          if (kind === 'noAnswer') return 'STUN serveri javob bermadi. VPN, tarmoq yoki brauzer sozlamalari bunday so‘rovlarni o‘tkazmaganda shunday bo‘ladi — bunday holda WebRTC orqali hech narsa sizib chiqmaydi. Biroq xizmat ishlamay qolganda ham ayni holat kuzatilishi mumkin, shu bois aniq bir narsa deb bo‘lmaydi.';
          if (kind === 'off') return 'Ushbu brauzerda WebRTC yo‘q yoki u o‘chirilgan: u orqali manzil sizib chiqmaydi.';
          if (kind === 'match') return `WebRTC orqali sayt odatiy yo‘l bilan aniqlanadigan manzilni ko‘rmoqda: ${ips.join(', ')}. Hech qanday sizib chiqish yo‘q.`;
          if (kind === 'unchecked') return `WebRTC orqali ${ips.join(', ')} manzili ko‘rinmoqda, ammo uni solishtirish uchun ma’lumot yo‘q: boshqa servislar javob bermadi. Uni 3-qadamdagi manzil bilan solishtiring.`;
          return `WebRTC orqali istalgan sayt ${ips.join(', ')} manzilini bilib olishi mumkin, oddiy yo‘l bilan esa saytlar ${seen.join(', ')} ni ko‘radi. Agar VPN yoqilgan bo‘lsa, bu klassik sizib chiqishdir: haqiqiy manzilingiz VPNni chetlab o‘tgan holda ko‘rinadi. VPNsiz holatda bu bir nechta tashqi manzilga ega mobil operatorlarda kuzatiladi.`;
        }
      }
    }
  },

  trackers: {
    pixel: { name: 'Reklama pikseli qiyofasidagi tuzoq', blocked: 'Bloklandi', open: 'Bloklanmadi' },
    analytics: { name: 'Tahlil skripti qiyofasidagi tuzoq', blocked: 'Bloklandi', open: 'Bloklanmadi' },
    iframe: { name: 'Reklama bloki qiyofasidagi tuzoq', blocked: 'Bloklandi', open: 'Bloklanmadi' },
    dnt: { name: 'Do Not Track signali', blocked: 'Yoqilgan', open: 'O‘chirilgan' },
    gpc: { name: 'Global Privacy Control signali', blocked: 'Yoqilgan', open: 'O‘chirilgan' },
    verdict: (blocked, total) => {
      if (blocked >= 3) return `Bloklovchi ishlamoqda: ${total} ta tekshiruvdan ${blocked} tasi muvaffaqiyatli o‘tdi.`;
      if (blocked >= 1) return `Qisman himoya: ${total} tadan ${blocked} ta. Bloklanmay qolgan ilmoqlar oddiy saytda faol hisoblagichlar bo‘lib xizmat qilgan bo‘lardi.`;
      return `Hech narsa bloklanmadi (${total} tadan 0 ta). Oddiy saytda barcha hisoblagichlar va piksellar ishlab ketgan bo‘lardi.`;
    }
  },

  summary: {
    title: 'Xulosa: kim nimani bilib oldi',
    lead: 'Siz hali na ism, na parol kiritdingiz. Ammo siz haqingizda allaqachon ma’lumotga ega bo‘lganlar:',
    parties: {
      os: vendor => `${vendor}: qurilma yoqilgan, model va tizim versiyasi, taxminiy joylashuv`,
      isp: name => `${name}: IP-manzilingiz, tarmoqqa kirish vaqti, har bir sayt nomi`,
      ispPending: 'Provayderingiz: IP-manzil, tarmoqqa kirish vaqti, har bir sayt nomi. 3-qadamdagi tugmani bosing va bu yerda uning nomi ko‘rinadi',
      browser: vendor => `${vendor}: brauzer versiyasi va sozlamalari; sinxronlash yoqilgan bo‘lsa — kirish tarixi`,
      dns: name => `DNS-server (${name}): siz ochgan har bir sayt nomi`,
      cloudflare: 'Cloudflare: IP-manzilingiz, brauzeringiz va ushbu saytga kirish so‘rovi yuborilgani holati',
      site: items => `Ushbu sayt: yuqoridagilarning barchasi hamda brauzer raqamli izi (${items})`
    },
    checklistTitle: 'Nima qilish kerak: bosqichma-bosqich qo‘llanma',
    shareButton: 'Ulashish',
    saveButton: 'Chop etish / Saqlash',
    share: {
      text: ({ device, parties, url }) => `Men ${device} orqali bitta saytni ochgunimcha, men haqimda quyidagilar ma’lum bo‘ldi: ${parties}. Bir daqiqa ichida o‘zingizni tekshirib ko‘ring: ${url}`,
      title: 'Saytni ochguningizcha siz haqingizda kimlar xabardor bo‘ladi',
      copied: 'Matn nusxalandi',
      shared: 'Yuborildi',
      error: 'Ulashib bo‘lmadi. Manzilni qo‘lda nusxalang.',
      unavailable: 'Kutib turing, sahifa hali ma’lumotlarni yig‘moqda'
    }
  },

  details: {
    title: 'Brauzer uzatgan barcha ma’lumotlar',
    groups: { device: 'Qurilma', browser: 'Brauzer', network: 'Tarmoq', server: 'Server nimani ko‘rdi', fingerprint: 'Raqamli izlar' },
    pending: '3-qadamdagi tekshiruvdan so‘ng paydo bo‘ladi',
    copy: 'Nusxalash uchun bosing',
    copied: 'Nusxalandi'
  },

  units: { gb: 'GB', yes: 'ha', no: 'yo‘q' },
  // The privacy line of the family footer. The footer itself is in the markup (index.html): name ·
  // year · the build mark on the left, this line on the right.
  // Under the intro on /uz/ only (scripts/locales.mjs, src/app.js): the Uzbek words are a machine translation.
  machineNote: 'Sahifa rus tilidan Tilmoch yordamida avtomatik ravishda tarjima qilingan, shuning uchun noaniqliklar bo‘lishi mumkin.',
  footerPrivacy: 'Barcha hisob-kitob brauzeringizning o‘zida bajariladi',
  footerThanks: 'Minnatdorchilik bildirish yoki xato haqida xabar berish',
  footerThanksHref: 'https://s.morgunov.tech/thanks',
  // What the page says about its own hosting: under the walk, not in the footer.
  pageNote: 'Xizmat Cloudflare’da joylashtirilgan.',
  footerVisits: n => `${n} marta tekshirildi`,
  statVisitors: pct => `${pct}% tashrif buyuruvchilarda`,
  errorMessage: msg => `Xato: ${msg}`,
  shareUrl: CANONICAL_URL
};
