// Uzbek strings of the page. Keys are the same in ru.js, en.js and uz.js; selftest.js checks that.
import { CANONICAL_URL } from '../config.js?v=4.6.0';

export default {
  // The words of the family chrome (the bar's menus, the skip link), as s.morgunov.tech says them.
  chrome: { skip: 'Asosiy kontentga o‘tish', changeLanguage: 'tilni o‘zgartirish', changeTheme: 'Mavzuni o‘zgartirish' },
  theme: { modes: { light: 'Yorug‘', dark: 'Qorong‘i', auto: 'Avto', 'high-contrast': 'Yuqori kontrast' } },
  meta: {
    title: 'Fingerprint — saytni ochguningizcha kim va nimani bilib oladi',
    description: 'Noutbukni ochishdan saytning yuklanishigacha olti qadam: har birida kim va nimani bilib oladi, sizning haqiqiy ma’lumotlaringizda, va nima qilish kerak.'
  },
  introTitle: 'Saytni ochguningizcha kim va nimani bilib oladi',
  introRichHtml: /* html */`
      <section class="fp-section" lang="uz" aria-labelledby="introTitle">
        <p>
          Noutbukni ochishdan sahifa yuklanishigacha bir nechta kompaniya siz haqingizda nimadir bilib oladi.
          Bu sahifa buni qadam-baqadam, sizning haqiqiy ma’lumotlaringizda ko‘rsatadi: quyidagilarning hammasi
          brauzeringiz hozirgina shu saytga bergan ma’lumotlar.
          3 va 6-qadamlarda hamda tashqi xizmatlar yordamidagi tekshiruvlarda o‘zingiz tugmalar orqali ishga tushirgan so‘rovlardan tashqari hech qayerga hech narsa yuborilmaydi.
        </p>
        <details>
          <summary class="intro-more">Bu sahifa ma’lumotlar bilan qanday ishlaydi</summary>
          <p>
            Hammasi brauzeringizda hisoblanadi va hech qayerga yuklanmaydi; hech qanday uchinchi tomon ularni ko‘rmaydi.
            Xizmat bepul, reklamasiz va ro‘yxatdan o‘tishsiz. Tarmoqqa chiqadigan narsalar:
          </p>
          <ul class="fp-list">
            <li>Sahifa ochilganda: Cloudflare dagi serverimizga umumiy statistika so‘rovi.
              Har qanday server kabi u IP manzilingiz va brauzeringizni ko‘radi.</li>
            <li>3-qadamdagi tugma bosilganda: serverimizga so‘rovlar. U IP, provayder va sarlavhalarni ko‘rsatadi, IP ni
              ipquery.io (zaxira: ipinfo.io) va Google DNS orqali tekshiradi. Hisobot IP ostida bir soat saqlanadi;
              anonim statistikaga (brauzer, OT, mamlakat) IP kirmaydi. Serverimiz ishlamasa, brauzer ochiq IP xizmatlaridan
              to‘g‘ridan-to‘g‘ri so‘raydi (ipapi.co, freeipapi.com, ipify.org, myip.com).</li>
            <li>morgunov.tech dizayn tizimining shriftlari va uslublar jadvallari muallifning o‘z sayti s.morgunov.tech dan
              keladi: har qanday server kabi u IP manzilingiz va brauzeringizni ko‘radi, lekin cookie qo‘ymaydi va
              analitika yuritmaydi. Bu so‘rovlar barmoq izingiz haqida hech narsa olib ketmaydi.</li>
            <li>6-qadamdagi «Belgi qoldirish» tugmasi bosilganda, brauzeringizning beshta joyidan qaysilari cookie fayllar tozalanganidan so‘ng saqlanib qolishini ko‘rsatish uchun, ularga bir sutkaga bitta tasodifiy son yoziladi. U hech qayerga yuborilmaydi: faqatgina belgisi bor cookie, har qanday cookie kabi, so‘rovlar bilan birga ushbu sayt serveriga ketadi, biroq server uni o‘qimaydi va saqlamaydi.</li>
            <li>6-qadamdan keyin tashqi xizmatlar ishtirokidagi tekshiruvlarda «Ha, ishga tushirish» tugmasi bosilganda ipleak.net (DNS sizib chiqishini tekshirish, AirVPN xizmati), ipify (IPv6) va Cloudflare STUN-serveriga (WebRTC) so‘rovlar yuboriladi. Ular sizning IP-manzilingiz va brauzeringizni, ipleak.net esa qo‘shimcha ravishda DNS-serverlaringiz manzillarini ham ko‘radi. Tugma bosilgunga qadar sahifa ularga murojaat qilmaydi; rozilik saqlab qolinmaydi.</li>
          </ul>
        </details>
      </section>
    `,

  stepLabel: n => `${n}-qadam, 6 tadan`,
  labels: {
    who: 'Kim bilib oladi',
    measured: 'Hozir o‘lchandi',
    afterCheck: '3-qadamdagi tekshiruvdan keyin ko‘rinadi',
    notVisible: 'Sahifadan bu ko‘rinmaydi: tizim shunday ishlaydi',
    how: 'Bu qanday ishlaydi',
    danger: 'Nega bu muhim',
    action: 'Nima qilish kerak',
    nothingToDo: 'Bu yerda qiladigan ish yo‘q'
  },

  parties: {
    nobody: 'Hozircha hech kim',
    nobodyNote: 'lekin bu qurilma pasportini brauzer 6-qadamda har bir saytga ko‘rsatadi',
    osVendor: 'tizim ishlab chiqaruvchisi',
    distro: 'distributiv hamjamiyati',
    distroNote: 'odatda telemetriya yo‘q',
    isp: 'provayderingiz',
    ispUnknown: 'internet-provayderingiz',
    carrier: 'mobil operatoringiz',
    wifiOwner: 'Wi-Fi routerining egasi',
    wifiOwnerNote: 'uy, ofis, kafe',
    everySite: 'har bir sayt',
    everySiteNote: 'IP manzilingizni ko‘radi',
    browserVendor: 'brauzer ishlab chiqaruvchisi',
    extensions: 'kengaytmalaringiz',
    extensionsNote: 'sahifalar mazmunini ko‘radi',
    dns: 'DNS-server',
    dnsDefault: 'odatda provayderning serveri',
    cloudflare: 'Cloudflare',
    cloudflareNote: 'bu sayt ishlaydigan tarmoq',
    siteOwner: 'sayt egasi',
    siteOwnerNote: 'bu yerda morgunov.tech',
    adNetworks: 'reklama tarmoqlari va hisoblagichlar',
    adNetworksNote: 'bu sahifada ular yo‘q; oddiy saytda 10 tadan 30 tagacha'
  },
  vendors: { apple: 'Apple', microsoft: 'Microsoft', google: 'Google', mozilla: 'Mozilla', brave: 'Brave Software', yandex: 'Yandex', opera: 'Opera', samsung: 'Samsung', vivaldi: 'Vivaldi', arc: 'The Browser Company' },

  rows: {
    device: 'Qurilma', screen: 'Ekran', gpu: 'Videokarta', memory: 'Xotira', cores: 'Protsessor', battery: 'Batareya', charging: ', quvvat olmoqda',
    timezone: 'Vaqt mintaqasi', languages: 'Tizim tillari', localTime: 'Qurilmadagi vaqt',
    os: 'Tizim', vendor: 'Ishlab chiqaruvchi', arch: 'Arxitektura',
    ip: 'IP manzilingiz', isp: 'Provayder', location: 'IP bo‘yicha joylashuv', connection: 'Ulanish turi', vpn: 'VPN yoki proksi', ipTimezone: 'IP bo‘yicha vaqt mintaqasi',
    browser: 'Brauzer', blocker: 'Reklama bloklovchisi', dnt: 'Do Not Track', gpc: 'Global Privacy Control', permissions: 'Berilgan ruxsatlar', cookies: 'Cookies', storage: 'Sayt xotirasi',
    host: 'Bu sayt ishlaydigan tarmoq', tls: 'Shifrlash versiyasi (TLS)', http: 'HTTP protokoli', colo: 'Eng yaqin tarmoq tuguni',
    userAgent: 'User-Agent', acceptLanguage: 'Brauzer so‘ragan tillar', clientHints: 'Client Hints', headerOrder: 'So‘rovdagi sarlavhalar soni',
    canvas: 'Grafik iz (Canvas)', audio: 'Ovoz izi', webgl: 'Videokarta izi (WebGL)', fonts: 'Shriftlar', webrtc: 'WebRTC orqali manzil oqishi', thirdParty: 'Bu sahifadagi begona resurslar',
    detected: 'aniqlandi', notDetected: 'aniqlanmadi', yes: 'ha', no: 'yo‘q', on: 'yoqilgan', off: 'o‘chirilgan', none: 'yo‘q', unknown: 'ma’lumot yo‘q',
    leak: 'manzil ko‘rinadi', safe: 'topilmadi', notChecked: 'tekshirilmagan', found: n => `${n} ta topildi`, mismatch: (ip, local) => `IP bo‘yicha ${ip}, qurilmada ${local}`, same: 'qurilma bilan mos',
    coresValue: n => `${n} yadro`, memoryValue: n => `≈${n} GB`,
    fontsFound: n => `${n} ta shrift`
  },
  connection: { residential: 'uy yoki ofis', mobile: 'mobil tarmoq', datacenter: 'ma’lumotlar markazi', vpn: 'VPN yoki proksi' },
  perms: { camera: 'kamera', microphone: 'mikrofon', geolocation: 'geolokatsiya' },
  deviceNames: {
    androidFlagship: 'Android-flagman smartfon', androidPhone: 'Android-smartfon', androidTablet: 'Android-planshet', androidDevice: 'Android-qurilma',
    windowsWorkstation: 'kuchli Windows ish stantsiyasi', windowsPowerful: 'kuchli Windows-kompyuter', windowsPc: 'Windows-kompyuter', windowsLaptop: 'Windows-noutbuk', windowsBudget: 'byudjetli Windows-kompyuter', linux: 'Linux-tizim'
  },

  steps: {
    s1: {
      title: { laptop: 'Siz noutbukni ochdingiz', phone: 'Siz telefonni qulfdan chiqardingiz', tablet: 'Siz planshetni qo‘lga oldingiz', desktop: 'Siz kompyuterni yoqdingiz' },
      subtitle: 'Internetdan oldin ham qurilma allaqachon tasvirlangan: model, ekran, xotira, vaqt mintaqasi, tillar',
      how: 'Saytga ekran o‘lchami, yadrolar soni, xotira hajmi yoki vaqt mintaqasini o‘qish uchun ruxsat kerak emas: brauzer buni har qanday skriptga beradi. Alohida olganda bular mayda narsalar, birgalikda esa taniladigan qurilma pasporti.',
      danger: 'Qurilma pasporti texnikangizning sinfi va narxini fosh qiladi. Do‘konlar va bron qilish xizmatlari qimmat qurilma egalariga yuqoriroq narx ko‘rsata oladi. Vaqt mintaqasi va tillar IP manzilsiz ham qayerda yashashingizni aytib beradi.',
      action: 'Bu oddiy ma’lumotlar, ularni saytlarni buzmasdan yashirib bo‘lmaydi. Esda tutish kerak bo‘lgan bitta narsa: ular so‘rovsiz har bir saytga ketadi. Himoya 4-qadamdan boshlanadi.'
    },
    s2: {
      title: 'Operatsion tizim ishga tushdi',
      lead: (os, vendor) => (vendor ? `Sizda ${os}. Uni ${vendor} ishlab chiqaradi va tizim yuklangan paytdan boshlab o‘zi internetga chiqadi.` : `Sizda ${os}. Tizim yuklangan paytdan boshlab o‘zi internetga chiqadi.`),
      how: 'Tizim yangilanishlarni tekshiradi, vaqtni sinxronlaydi, Apple da ishga tushirilgan dasturlarning imzosini tekshiradi, Microsoft va Google da diagnostika yuboradi. Ishlab chiqaruvchi qurilma yoqilganini, taxminan qayerdaligini (ko‘rinadigan Wi-Fi tarmoqlari bo‘yicha) va seriya raqamini bilib oladi.',
      danger: 'Bu kundalik ma’noda kuzatuv emas, lekin ishlab chiqaruvchida aniq jurnal bor: qurilma qachon va qayerda tarmoqqa chiqqan. U rasmiy so‘rov bo‘yicha beriladi va buzib kirishlarda oqib chiqadi.',
      action: {
        mac: 'Tizim sozlamalari → Maxfiylik va xavfsizlik → Analitika va yaxshilashlar: «Apple ga yuborish» belgisini oling.',
        ios: 'Sozlamalar → Maxfiylik va xavfsizlik → Analitika va yaxshilashlar: hammasini o‘chiring.',
        windows: 'Parametrlar → Maxfiylik → Diagnostika va fikr-mulohaza: faqat majburiy ma’lumotlarni qoldiring.',
        android: 'Sozlamalar → Google → Barcha xizmatlar → Foydalanish va diagnostika: o‘chiring.',
        chromeos: 'Sozlamalar → Maxfiylik va xavfsizlik: foydalanish ma’lumotlarini yuborishni o‘chiring.',
        linux: 'Odatda o‘chiradigan narsa yo‘q: aksariyat distributivlar telemetriya yubormaydi.',
        other: 'Tizim sozlamalarida «Diagnostika» yoki «Analitika» bo‘limini toping va ma’lumot yuborishni o‘chiring.'
      }
    },
    s3: {
      title: { wifi: 'Siz Wi-Fi ga ulandingiz', cellular: 'Siz mobil operator orqali tarmoqqa chiqdingiz', other: 'Siz internetga ulandingiz' },
      subtitle: 'Provayder siz tarmoqda ekaningizni bilib oladi va siz kirgan har bir saytning manzilini ko‘radi',
      check: {
        button: 'Provayder nimani ko‘rishini bilish',
        note: 'Cloudflare dagi serverimizga bitta so‘rov. U har qanday sayt kabi IP manzilingiz va brauzer sarlavhalarini ko‘radi, manzil kimga tegishli ekanini ipquery.io va Google DNS dan so‘raydi va javobni sizga qaytaradi. Hisobot IP ostida bir soat saqlanadi; anonim statistikaga IP kirmaydi.',
        loading: 'So‘ralmoqda…',
        recheck: 'Yana tekshirish',
        failed: 'Server javob bermadi. Keyinroq urinib ko‘ring.'
      },
      how: 'Provayder sizga IP manzil beradi va butun trafikni o‘zi orqali o‘tkazadi. Shifrlangan sahifalar mazmunini o‘qimaydi, lekin sayt nomlarini ko‘radi: DNS so‘rovlarida va har bir ulanishning boshida (SNI maydoni). Wi-Fi routerining egasi ham xuddi shuni ko‘radi.',
      danger: 'Manzillar jurnali oylab va yillab saqlanadi: ko‘p mamlakatlarda provayderni qonun majburlaydi. IP bo‘yicha saytlar mamlakat va shaharni aniqlaydi, narx va kontent mavjudligini o‘zgartiradi, antifrod tizimlari esa turli saytlardagi harakatlaringizni bog‘laydi.',
      action: 'Tekshirilgan jurnalsiz siyosatli VPN (Mullvad, ProtonVPN) sayt nomlarini provayderdan yashiradi, lekin xuddi shu ishonchni VPN xizmatiga o‘tkazadi. VPN allaqachon yoqilgan bo‘lsa, vaqt mintaqangiz mamlakatidagi serverni tanlang: nomuvofiqlik VPN ni saytlarga fosh qiladi.'
    },
    s4: {
      title: name => `Siz ${name} ni ochdingiz`,
      subtitle: 'Brauzer qurilma pasportiga o‘z belgilari va sozlamalarini qo‘shadi',
      how: 'Brauzer ishlab chiqaruvchisi har qanday saytdan ko‘proq ko‘radi: sinxronlash yoqilgan bo‘lsa tarixni va Safe Browsing da tekshiriladigan har bir manzilni. Kengaytmalar kirish huquqi bor sahifalar mazmunini ko‘radi. Saytlar versiya, sozlamalar va berilgan ruxsatlarni ko‘radi.',
      danger: 'Kamera, mikrofon yoki geolokatsiyaga berilgan ruxsatni sayt qayta so‘ramasdan ishlatadi. Kam uchraydigan brauzer, noodatiy kengaytmalar to‘plami yoki yoqilgan Do Not Track o‘zi sizni ajratib ko‘rsatadi: shunday sozlaganlar kam.',
      action: {
        chrome: 'chrome://settings/content: kerak bo‘lmagan saytlardan kamera, mikrofon va geolokatsiya ruxsatini qaytarib oling. Chrome Web Store dan uBlock Origin Lite o‘rnating.',
        firefox: 'Sozlamalar → Maxfiylik va xavfsizlik → Kuchaytirilgan himoya: Qat’iy. uBlock Origin o‘rnating. Global Privacy Control ni yoqing: about:config → privacy.globalprivacycontrol.enabled → true.',
        brave: 'Shields allaqachon ishlayapti. Sozlamalar → Shields → Barmoq izini bloklash: Qat’iy ekanini tekshiring. Ortiqcha ruxsatlarni brave://settings/content da qaytarib oling.',
        safari: 'Sozlamalar → Maxfiylik → «Saytlararo kuzatuvning oldini olish». App Store dan AdGuard for Safari o‘rnating. Sayt ruxsatlari: Sozlamalar → Veb-saytlar.'
      }
    },
    s5: {
      title: 'Siz sayt manzilini kiritdingiz',
      subtitle: 'Sahifa ochilishidan oldin sayt nomi DNS ga ketadi, brauzer esa serverga o‘zini tanishtiradi',
      how: 'Avval brauzer DNS-serverdan saytning IP sini so‘raydi. Odatda bu provayderning serveri va u har bir nomni yozib qo‘yadi. Keyin brauzer shifrlangan ulanish ochadi: mazmun shifrlangan, lekin birinchi paketdagi sayt nomi ochiq (SNI), ulanish parametrlari — shifrlash versiyasi, shifrlar to‘plami — esa brauzerning yana bir belgisi.',
      danger: 'DNS jurnali qiziqishlar xaritasi. youtube.com, webmd.com, ish qidirish sayti, kvartira ijarasi sayti bir kechada birorta sahifa o‘qilmasdan ham hikoya aytib beradi. Ba’zi mamlakatlarda DNS jurnallari bloklash uchun ishlatiladi.',
      action: 'DNS over HTTPS ni yoqing: Chrome → Sozlamalar → Maxfiylik → Xavfsiz DNS; Firefox → Sozlamalar → Maxfiylik → DNS over HTTPS; Android → Sozlamalar → Tarmoq → Shaxsiy DNS; iOS da DoH profili orqali. Provayder DNS so‘rovlarini ko‘rmay qo‘yadi. SNI dagi sayt nomini u hali ham ko‘radi: buni faqat VPN yopadi.'
    },
    s6: {
      title: 'Sayt ochildi',
      subtitle: 'Server so‘rovni oldi, sahifa skriptlarni ishga tushirdi: 1–5-qadamlardagi hamma narsa endi saytda',
      serverTitle: 'Server skriptlardan oldin nimani oldi',
      scriptsTitle: 'Bu sahifa skriptlari nimani yig‘di',
      baitTitle: 'Bloklovchini tekshirish',
      baitNote: 'Sahifadagi uchta xo‘rak: bloklovchilar yashiradigan klasslar bilan, hamda brauzerning ikkita signali. Hech narsa hech qayerdan yuklanmaydi.',
      mark: {
        title: 'Superkuki sinovi: cookie fayllar tozalanganda nimalar saqlanib qoladi',
        intro: 'Brauzerning bir yo‘la beshta joyida bitta tasodifiy son ko‘rinishidagi belgini qoldirish uchun tugmani bosing. Keyin ushbu saytning cookie fayllarini odatdagidek tozalang va bu sahifaga qaytib, uni yangilang: sahifa qaysi joylar sizni hali ham eslab qolganini ko‘rsatadi.',
        button: 'Belgi qoldirish',
        remove: 'Belgini o‘chirish',
        stores: { cookie: 'Cookie', localStorage: 'localStorage', indexedDB: 'IndexedDB', cacheStorage: 'Cache Storage', httpCache: 'Brauzer keshi' },
        kept: id => `Eslaydi ${id}`,
        keptVisit: 'Tashrifni eslaydi',
        gone: 'Unutdi',
        unavailable: 'Mavjud emas',
        // unknown: sahifa o‘qiy olmagan joylar; ular haqida «unutdi» demaydi.
        verdict: ({ cookie, kept, cacheKept, total, unknown = [] }) => {
          const tail = unknown.length ? ` Sahifa tekshira olmaydi: ${unknown.join(', ')} — belgi u yerda qolib ketishi mumkin.` : '';
          if (!kept.length) return `Sahifa tekshirishi mumkin bo‘lgan hech bir joyda belgi saqlanmaydi.${tail}`;
          if (cookie === 'kept' && kept.length === total) return `Belgi hamma joyda turibdi: siz hali hech narsani tozalamadingiz. Ushbu saytning cookie fayllarini odatdagidek tozalang va sahifani yangilang.${tail}`;
          if (cookie === 'gone' && cacheKept && kept.length === 1) return `${unknown.length ? 'Sahifa tekshirishi mumkin bo‘lgan cookie-fayllar va xotira omborlari tozalandi, biroq brauzer keshi bu yerda bo‘lganingizni hali ham eslab turibdi.' : 'Cookie-fayllar va sayt xotirasi tozalangan bo‘lsa-da, brauzer keshi bu yerga kirganingizni hali ham eslab turadi.'} Treker o‘z raqamini keshda — faylning ETag ko‘rsatkichida saqlaydi va undan cookie-faylni qaytaradi. Sayt sizni unutishi uchun cookie-fayllar bilan birga uning keshdagi fayllarini ham tozalab turing.${tail}`;
          if (cookie === 'gone') return `Cookie fayllari endi yo‘q, lekin belgi hali ham quyidagi joylarda saqlanib turibdi: ${kept.join(', ')}. Treker u yerdan sonni o‘qib olib, cookie faylini sezdirmasdan joyiga qaytargan bo‘lardi — superkuki degani aynan shu.${cacheKept ? ' Sayt sizni unutishi uchun, cookie fayllari bilan birga uning keshdagi fayllarini ham tozalang.' : ''}${tail}`;
          return `Belgi hali ham ${total} ta joydan ${kept.length} tasida saqlanib turibdi: ${kept.join(', ')}.${tail}`;
        },
        allGone: 'Ushbu brauzerning hech bir joyida bu sahifaning belgisi saqlanmayapti. Agar siz uni qoldirib, keyin sayt ma’lumotlarini tozalagan bo‘lsangiz, barchasi unutildi: bunday tozalashda superkukining yashirinishiga joy qolmaydi.',
        note: 'Belgi — bu tasodifiy son va u qoldirilgan vaqtdir. U brauzerda bir sutka saqlanadi va hech qayerga yuborilmaydi: cookie, har qanday cookie kabi, ushbu sayt serveriga ketadi, biroq server uni o‘qimaydi va saqlamaydi, brauzer keshida esa faqatgina bo‘sh fayl — tashrif fakti qoladi. «Belgini o‘chirish» tugmasi uni keshdan tashqari hamma joydan o‘chirib tashlaydi: hech bir veb-sahifa keshni tozalay olmaydi, bu sahifa esa bir sutkadan keyin o‘sha nusxani o‘qishni to‘xtatadi.',
        limits: 'Treker sizni anglatuvchi son bilan ham xuddi shunday ish tutadi: siz bitta joyni tozalaganingizda, u sonni boshqa joydan o‘qib oladi va qaytadan yozib qo‘yadi. Kesh orqali son faylning ETag‘idan yoki sizda uning qaysi fayllari allaqachon mavjudligiga qarab o‘qib olinadi. Bu yerda HSTS va favicon bilan bog‘liq hiylalar tekshirilmaydi: ular uchun o‘nlab subdomenlar va siz haqingizdagi ma’lumotni qayta o‘qiydigan server kerak bo‘ladi, ustiga-ustak brauzerlar ularning bir qismini allaqachon cheklab qo‘ygan. Endilikda brauzerlar har bir saytning xotirasi va keshini alohida saqlaydi, shuning uchun bunday belgi bitta saytga sizni o‘z sahifalarida tanib olish imkonini beradi, lekin boshqa saytlarda kuzatishiga yo‘l qo‘ymaydi.'
      },
      how: 'Skriptlardan oldin server User-Agent, tillar va sarlavhalar tartibini oladi. Keyin skriptlar ko‘rinmas rasm chizadi va tovushsiz ovoz ijro etadi: natija videokarta va drayverlarga bog‘liq, sizda har safar bir xil, boshqalarda boshqacha. Sayt sizni cookie siz va tarix tozalangandan keyin ham shunday taniydi.',
      danger: 'Bitta reklama tarmog‘i bor minglab saytlardagi bir xil iz profilga aylanadi: qiziqishlar, xaridlar, yo‘nalishlar, salomatlik. Profillar ma’lumot brokerlariga sotiladi, oqib chiqadi va o‘chirilmaydi.',
      action: {
        chrome: 'uBlock Origin Lite hisoblagichlarni bloklaydi. Chrome barmoq izidan himoya qilmaydi: muhim ishlar uchun ikkinchi brauzer — Brave yoki Firefox — tuting.',
        firefox: 'uBlock Origin va about:config → privacy.resistFingerprinting → true: Firefox har bir saytga bir xil rasm bera boshlaydi.',
        brave: 'Shields → Barmoq izini bloklash: Qat’iy. Brave Canvas va ovozga shovqin qo‘shadi, iz saytdan saytga o‘zgaradi.',
        safari: 'Safari barmoq izidan qisman o‘zi himoya qiladi. Hisoblagichlarga qarshi AdGuard for Safari qo‘shing.'
      }
    }
  },

  // Tests with third-party services after step 6 (thirdparty.js, walk.js): only on their button.
  thirdParty: {
    label: 'Ixtiyoriy',
    title: 'Tashqi xizmatlar orqali tekshirish',
    subtitle: 'VPN ni chetlab o‘tuvchi uchta odatiy sizib chiqish',
    lead: 'Yuqoridagilarning barchasini sahifa o‘zi aniqladi. Quyidagi uchta tekshiruvni esa bunday o‘tkazib bo‘lmaydi: nimalarni ko‘rganini aytib beradigan begona server kerak bo‘ladi. Ular VPN foydalanuvchilari uchun muhim bo‘lgan savolga javob beradi: kompyuteringiz VPN ni chetlab o‘tib, DNS, IPv6 yoki WebRTC orqali sizni fosh qilib qo‘ymayaptimi?',
    servicesTitle: 'Sahifa kimga murojaat qiladi',
    hosts: 'Manzillar',
    policy: 'Maxfiylik siyosati',
    services: {
      dns: { test: 'DNS sizib chiqishini tekshirish', sees: 'AirVPN kompaniyasining xizmati. IP-manzilingiz va brauzeringizni, shuningdek, siz uchun saytlarni qidiradigan DNS-serverlarning manzillarini ko‘radi. ipleak.net’ning o‘z siyosati yo‘q; AirVPN siyosatiga ko‘ra (havola yonida) IP-manzillar disklarga yozilmaydi va faqat ishlash uchun zarur bo‘lgan vaqtdagina xotirada saqlanadi.' },
      ipv6: { test: 'IPv6 tekshiruvi', sees: 'IP-manzilingizni — IPv6 va IPv4’ni — hamda brauzeringizni ko‘radi. Tashrif buyuruvchilar haqida hech narsani yozib olmasligini ta’kidlaydi.' },
      stun: { test: 'WebRTC tekshiruvi', sees: 'Ushbu sahifa joylashgan Cloudflare kompaniyasining STUN-serveri. IP-manzilingizni ko‘radi va javob tariqasida aynan uni qaytaradi.' }
    },
    button: 'Ha, ishga tushirish',
    running: 'Tekshirilmoqda…',
    rerun: 'Qayta tekshirish',
    note: 'Tugma bosilmaguncha, sahifa ushbu xizmatlarning hech biriga murojaat qilmaydi. Tugmani bosish faqat shu safargi tekshiruv uchun rozilikni bildiradi: u hech qayerda saqlanib qolmaydi, sahifa yangilangandan so‘ng qaytadan ruxsat so‘raydi. So‘rovlar cookie-fayllarsiz va ushbu sahifa manzilisiz yuboriladi.',
    waiting: 'Javob kutilmoqda…',
    limits: 'Bu kafolat emas, shunchaki tekshiruvdir: xizmat adashishi, VPN esa turli tarmoqlarda o‘zini turlicha tutishi mumkin. Agar tekshiruvda ma’lumotlar sizib chiqishi aniqlansa, VPN dagi sizib chiqishdan himoyani yoqing (u «kill switch», «IPv6 ni bloklash» yoki «shaxsiy DNS» deb ataladi) va qaytadan tekshiring.',
    tests: {
      dns: {
        title: 'DNS sizib chiqishi',
        yourIp: 'ipleak.net uchun manzilingiz',
        resolvers: 'Sayt manzillarini kim qidirdi',
        result: 'Natija',
        badge: { noAnswer: 'Xizmat javob bermadi', same: 'Sizib chiqish yo‘q', public: 'Sizib chiqish yo‘q', other: 'Tekshiring', leak: 'Sizib chiqishga o‘xshaydi' },
        verdict: ({ kind, yours, same = [], public: pub = [], other = [] }) => {
          if (kind === 'noAnswer') return 'Xizmat javob bermadi yoki brauzer sahifaga tekshiruv so‘rovlarini yuborishga ruxsat bermadi. Bu tekshiruv DNS sizib chiqishi haqida hech narsa demaydi.';
          if (kind === 'same') return `Sayt manzillarini siz internetga chiqadigan tarmoqning o‘zi qidirmoqda: ${yours || '—'}. Agar VPN yoqilgan bo‘lsa, bular uning serverlari va hech qanday sizib chiqish yo‘q. Agar o‘chiq bo‘lsa — bu sizning provayderingiz: u xuddi 5-qadamdagi kabi qaysi saytlarni ochayotganingizni ko‘radi.`;
          if (kind === 'public') return `Sayt manzillarini ommaviy DNS-xizmat qidirmoqda: ${pub.join(', ')}. Bu sizib chiqish emas: brauzeringiz, tizimingiz yoki VPN shunday sozlangan. Lekin ushbu xizmat qaysi saytlarni ochayotganingizni ko‘radi.`;
          if (kind === 'leak') return `Aftidan, VPN yoqilgan (3-qadam), ammo sayt manzillarini boshqa tarmoq qidirmoqda: ${other.join(', ')}. Agar bu VPN serverlaringiz emas, balki uyingizdagi provayder bo‘lsa — bu DNS sizib chiqishidir: trafik VPN orqali o‘tayotgan bo‘lsa-da, u qaysi saytlarni ochayotganingizni ko‘radi.`;
          const known = [...(same.length ? [yours ? `manzilingiz tarmog‘i (${yours})` : 'manzilingiz tarmog‘i'] : []), ...pub];
          const lead = known.length ? `${known.join(' va ')} dan tashqari, sayt manzillarini ${other.join(', ')} ham qidirmoqda.` : `Sayt manzillarini manzilingiz tarmog‘i emas, balki boshqasi qidirmoqda: ${other.join(', ')}.`;
          return `${lead.charAt(0).toUpperCase()}${lead.slice(1)} Agar VPN o‘chiq bo‘lsa, bu odatda provayder yoki routerning DNS-serverlari bo‘ladi va hammasi joyida. Agar VPN yoqilgan bo‘lsa — bu sizib chiqish: ushbu tarmoq VPN ni chetlab o‘tib, qaysi saytlarni ochayotganingizni ko‘radi.`;
        }
      },
      ipv6: {
        title: 'IPv6 sizib chiqishi',
        result: 'Natija',
        absent: 'yo‘q',
        badge: { noAnswer: 'Xizmat javob bermadi', none: 'IPv6 yo‘q', both: 'IPv6 bor', vpn: 'Tekshiring' },
        verdict: ({ kind, v6, v4 }) => {
          if (kind === 'noAnswer') return 'Xizmat IPv6 bo‘yicha ham, IPv4 bo‘yicha ham javob bermadi. Ushbu tekshiruv sizda IPv6 bor-yo‘qligini aniqlay olmadi.';
          if (kind === 'none') return 'Sizda IPv6 manzili yo‘q, shuning uchun IPv6 orqali hech narsa sizib chiqmaydi: saytlar faqat IPv4 manzilni ko‘radi.';
          if (kind === 'vpn') return `Aftidan, VPN yoniq (3-qadam), sizda esa ${v6} IPv6 manzili bor. Agar VPN IPv6 ni qo‘llab-quvvatlamasa, bu provayderingizning manzili bo‘ladi va IPv6 bilan ishlaydigan saytlar uni VPN ni chetlab o‘tib ko‘radi. VPN ni o‘chiring va yana bir bor tekshiring: agar manzil o‘zgarmasa, bu sizib chiqish demakdir — VPN da «IPv6 ni bloklash» funksiyasini yoqing yoki tarmoq sozlamalarida IPv6 ni o‘chirib qo‘ying.`;
          return `Sizda ikkita manzil bor: IPv6 ${v6} va IPv4 ${v4 || '—'}. IPv6 bilan ishlay oladigan saytlar birinchisini ko‘radi. VPNsiz bu normal holat. VPN ni yoqqaningizda, yana bir bor tekshiring: IPv6 manzili o‘zgarishi yoki yo‘qolishi kerak. Agar u o‘zgarmagan bo‘lsa, VPN IPv6 ni chetlab o‘tkazib yuboryapti.`;
        }
      },
      stun: {
        title: 'WebRTC sizib chiqishi',
        found: 'STUN aniqlagan manzil',
        result: 'Natija',
        badge: { noAnswer: 'Xizmat javob bermadi', off: 'WebRTC o‘chiq', match: 'Sizib chiqish yo‘q', unchecked: 'Solishtirishga hech narsa yo‘q', leak: 'Sizib chiqishga o‘xshaydi' },
        verdict: ({ kind, ips = [], seen = [] }) => {
          if (kind === 'noAnswer') return 'STUN serveri javob bermadi. VPN, tarmoq yoki brauzer sozlamalari bunday so‘rovlarni o‘tkazib yubormaganda shunday bo‘ladi — bunda WebRTC orqali hech narsa sizib chiqmaydi. Ammo xizmat ishlamayotganda ham shunday bo‘lishi mumkin, shuning uchun aniq bir narsa deb bo‘lmaydi.';
          if (kind === 'off') return 'Bu brauzerda WebRTC yo‘q yoki u o‘chirib qo‘yilgan: u orqali manzil sizib chiqmaydi.';
          if (kind === 'match') return `WebRTC orqali sayt odatdagi yo‘l bilan aniqlaydigan manzilni bilib oladi: ${ips.join(', ')}. Sizib chiqish yo‘q.`;
          if (kind === 'unchecked') return `WebRTC orqali ${ips.join(', ')} manzili ko‘rinyapti, lekin uni solishtirish uchun hech narsa yo‘q: boshqa xizmatlar javob bermadi. Uni 3-qadamdagi manzil bilan solishtiring.`;
          return `WebRTC orqali har qanday sayt ${ips.join(', ')} manzilini bilib olishi mumkin, odatdagi yo‘l bilan esa saytlar ${seen.join(', ')} manzilini ko‘radi. Agar VPN yoqilgan bo‘lsa, bu odatiy sizib chiqishdir: haqiqiy manzilingiz VPN ni chetlab o‘tib ko‘rinib qolyapti. VPNsiz bunday holat bir nechta tashqi manzilga ega mobil operatorlarda uchraydi.`;
        }
      }
    }
  },

  trackers: {
    pixel: { name: 'Reklama pikseli uchun xo‘rak', blocked: 'Bloklandi', open: 'Bloklanmadi' },
    analytics: { name: 'Analitika skripti uchun xo‘rak', blocked: 'Bloklandi', open: 'Bloklanmadi' },
    iframe: { name: 'Reklama bloki uchun xo‘rak', blocked: 'Bloklandi', open: 'Bloklanmadi' },
    dnt: { name: 'Do Not Track signali', blocked: 'Yoqilgan', open: 'O‘chirilgan' },
    gpc: { name: 'Global Privacy Control signali', blocked: 'Yoqilgan', open: 'O‘chirilgan' },
    verdict: (blocked, total) => {
      if (blocked >= 3) return `Bloklovchi o‘z joyida: ${total} tekshiruvdan ${blocked} tasi o‘tdi.`;
      if (blocked >= 1) return `Qisman himoya: ${total} tadan ${blocked} tasi. Joyida qolgan xo‘raklar oddiy saytda jonli hisoblagichlar bo‘lardi.`;
      return `Hech narsa bloklanmadi (${total} tadan 0). Oddiy saytda barcha hisoblagich va piksellar ishlab ketardi.`;
    }
  },

  summary: {
    title: 'Xulosa: kim nimani bilib oldi',
    lead: 'Siz hali na ism, na parol kiritdingiz. Mana kim siz haqingizda allaqachon nimanidir biladi:',
    parties: {
      os: vendor => `${vendor}: qurilma yoqilgan, model va tizim versiyasi, taxminiy joylashuv`,
      isp: name => `${name}: IP manzilingiz, tarmoqqa chiqqan vaqtingiz, har bir saytning nomi`,
      ispPending: 'Provayderingiz: IP manzil, tarmoqqa chiqqan vaqt, har bir saytning nomi. 3-qadamdagi tugmani bosing, bu yerda uning nomi paydo bo‘ladi',
      browser: vendor => `${vendor}: brauzer versiyasi va sozlamalari; sinxronlash yoqilgan bo‘lsa, tarix`,
      dns: name => `DNS-server (${name}): siz ochgan har bir saytning nomi`,
      cloudflare: 'Cloudflare: IP manzilingiz, brauzeringiz va shu saytga so‘rov yuborilgani',
      site: items => `Bu sayt: yuqoridagilarning hammasi va brauzer izi (${items})`
    },
    checklistTitle: 'Nima qilish kerak, har qadamga bittadan',
    shareButton: 'Ulashish',
    saveButton: 'Chop etish / Saqlash',
    share: {
      text: ({ device, parties, url }) => `Men ${device} dan bitta saytni ochguncha men haqimda bilib olganlar: ${parties}. O‘zingizni bir daqiqada tekshiring: ${url}`,
      title: 'Saytni ochguningizcha kim siz haqingizda bilib oladi',
      copied: 'Matn nusxalandi',
      shared: 'Yuborildi',
      error: 'Ulashib bo‘lmadi. Manzilni qo‘lda nusxalang.',
      unavailable: 'Kuting, sahifa hali ma’lumot yig‘moqda'
    }
  },

  details: {
    title: 'Brauzer bergan barcha ma’lumotlar',
    groups: { device: 'Qurilma', browser: 'Brauzer', network: 'Tarmoq', server: 'Server nimani ko‘rdi', fingerprint: 'Izlar' },
    pending: '3-qadamdagi tekshiruvdan keyin paydo bo‘ladi',
    copy: 'Nusxalash uchun bosing',
    copied: 'Nusxalandi'
  },

  units: { gb: 'GB', yes: 'ha', no: 'yo‘q' },
  // The privacy line of the family footer. The footer itself is in the markup (index.html): name ·
  // year · the build mark on the left, this line on the right.
  machineNote: 'Sahifani rus tilidan Tilmoch mashina tarjimoni o‘girdi, shu bois noaniqliklar bo‘lishi mumkin.',
  footerPrivacy: 'Hammasi brauzeringizda hisoblanadi',
  footerThanks: 'Rahmat aytish yoki xato haqida xabar berish',
  footerThanksHref: 'https://s.morgunov.tech/thanks',
  // What the page says about its own hosting: under the walk, not in the footer.
  pageNote: 'Cloudflare da joylashtirilgan.',
  footerVisits: n => `${n} marta tekshirildi`,
  statVisitors: pct => `${pct}% tashrif buyuruvchilarda`,
  errorMessage: msg => `Xato: ${msg}`,
  shareUrl: CANONICAL_URL
};
