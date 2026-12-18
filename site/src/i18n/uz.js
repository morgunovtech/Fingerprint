// Uzbek strings of the page. The plain strings and the templates are i18n/uz.json, the build of the
// family's scripts/tilmoch.mjs from i18n/ru.json and the translation memory scripts/uz/strings.json
// (a correction goes into the memory), which the page imports as uz.strings.js (scripts/strings.mjs).
// Here are only what is written by hand: the functions with grammar or branches of their own, the
// intro (Tilmoch's words of 4.7.0, element by element) and the page's address. Keys are the same in
// ru, en and uz; selftest.js checks that.
import { CANONICAL_URL } from '../config.js?v=4.7.4';
import strings from './uz.strings.js?v=4.7.4';
import { dictionary } from './dictionary.js?v=4.7.4';

export default dictionary(strings, {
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

  rows: {
    fontsFound: n => `${n} ta shrift`
  },

  steps: {
    s2: {
      lead: (os, vendor) => (vendor ? `Sizda ${os} o‘rnatilgan. Uni ${vendor} ishlab chiqaradi va tizim ishga tushishi bilanoq internetga o‘zi mustaqil ulanadi.` : `Sizda ${os} o‘rnatilgan. Tizim ishga tushishi bilanoq internetga o‘zi mustaqil ulanadi.`)
    },
    s6: {
      mark: {
        // unknown: the places the page could not read; it never says they forgot.
        verdict: ({ cookie, kept, cacheKept, total, unknown = [] }) => {
          const tail = unknown.length ? ` Sahifa tekshira olmaydi: ${unknown.join(', ')} — belgi u yerda qolgan bo‘lishi mumkin.` : '';
          if (!kept.length) return `Sahifa tekshirishi mumkin bo‘lgan joylarning hech birida belgi saqlanmagan.${tail}`;
          if (cookie === 'kept' && kept.length === total) return `Belgi hamma joyda turibdi: siz hali hech narsani tozalamagansiz. Ushbu saytning cookie-fayllarini odatdagidek tozalang va sahifani yangilang.${tail}`;
          if (cookie === 'gone' && cacheKept && kept.length === 1) return `${unknown.length ? 'Sahifa tekshira oladigan kuki (cookie) fayllari va xotira tozalandi' : 'Saytning kuki (cookies) fayllari va xotirasi tozalandi'}, lekin brauzer keshi sizning bu yerga kirganingizni hali ham eslab turibdi. Treker faylning ETag qismida o‘z identifikatorini saqlaydi va undan cookie-faylni qayta tiklaydi. Sayt sizni butunlay unutishi uchun cookie-fayllar bilan birga uning keshdagi fayllarini ham tozalang.${tail}`;
          if (cookie === 'gone') return `Cookie endi yo‘q, lekin belgi hali ham saqlanmoqda: ${kept.join(', ')}. Treker identifikatorni u yerdan o‘qib olib, cookie-faylni sezdirmasdan joyiga qaytargan bo‘lardi — bu superkuki deb ataladi.${cacheKept ? ' Sayt sizni butunlay unutishi uchun kuki (cookies) bilan birga uning keshdagi fayllarini ham tozalang.' : ''}${tail}`;
          return `Belgi ${total} ta joydan ${kept.length} tasida saqlanmoqda: ${kept.join(', ')}.${tail}`;
        }
      }
    }
  },

  thirdParty: {
    tests: {
      dns: {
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
        verdict: ({ kind, v6, v4 }) => {
          if (kind === 'noAnswer') return 'Xizmat na IPv6, na IPv4 orqali javob berdi. Sizda IPv6 bor-yo‘qligini bu tekshiruv aniqlay olmadi.';
          if (kind === 'none') return 'Sizda IPv6-manzil yo‘q, shuning uchun IPv6 orqali hech narsa sizib chiqmaydi: saytlar faqat IPv4-manzilni ko‘radi.';
          if (kind === 'vpn') return `VPN yoqilganga o‘xshaydi (3-qadam), ammo sizda ${v6} IPv6-manzili bor. Agar VPN IPv6-ni qo‘llab-quvvatlamasa, bu provayderingiz manzili hisoblanadi va IPv6 bilan ishlaydigan saytlar uni VPNni chetlab o‘tgan holda ko‘radi. VPNni o‘chirib, qayta tekshiring: agar manzil o‘zgarmasa, bu sizib chiqish demakdir — VPN sozlamalarida «IPv6 ni bloklash»ni yoqing yoki tarmoq sozlamalarida IPv6-ni o‘chirib qo‘ying.`;
          return `Sizda ikkita manzil bor: IPv6 ${v6} va IPv4 ${v4 || '—'}. IPv6 bilan ishlay oladigan saytlar birinchi manzilni ko‘radi. VPNsiz bu odatiy holat. VPNni yoqqaningizdan so‘ng yana bir bor tekshiring: IPv6-manzil o‘zgarishi yoki yo‘qolishi kerak. Agar u avvalgidek qolsa, demak VPN IPv6-trafikni o‘zidan o‘tkazmayapti.`;
        }
      },
      stun: {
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
    verdict: (blocked, total) => {
      if (blocked >= 3) return `Bloklovchi ishlamoqda: ${total} ta tekshiruvdan ${blocked} tasi muvaffaqiyatli o‘tdi.`;
      if (blocked >= 1) return `Qisman himoya: ${total} tadan ${blocked} ta. Bloklanmay qolgan ilmoqlar oddiy saytda faol hisoblagichlar bo‘lib xizmat qilgan bo‘lardi.`;
      return `Hech narsa bloklanmadi (${total} tadan 0 ta). Oddiy saytda barcha hisoblagichlar va piksellar ishlab ketgan bo‘lardi.`;
    }
  },

  shareUrl: CANONICAL_URL
});
