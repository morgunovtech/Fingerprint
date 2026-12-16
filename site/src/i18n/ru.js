// Russian strings of the page. The plain strings and the templates with {placeholders} are
// i18n/ru.json — the source of the Uzbek too (scripts/tilmoch.mjs, the `translate` key of ds.json) —
// which the page imports as ru.strings.js (scripts/strings.mjs). Here are only the functions with
// grammar or branches of their own, and the page's address. The Russian intro lives in the markup
// (#introText); app.js reads it from there. Keys are the same in ru, en and uz; selftest.js checks that.
import { CANONICAL_URL } from '../config.js?v=4.7.2';
import strings from './ru.strings.js?v=4.7.2';
import { dictionary } from './dictionary.js?v=4.7.2';

export default dictionary(strings, {
  rows: {
    fontsFound: n => { const m10 = n % 10, m100 = n % 100; const word = m10 === 1 && m100 !== 11 ? 'шрифт' : m10 >= 2 && m10 <= 4 && (m100 < 10 || m100 >= 20) ? 'шрифта' : 'шрифтов'; return `${n} ${word}`; }
  },

  steps: {
    s2: {
      lead: (os, vendor) => (vendor ? `У вас ${os}. Её делает ${vendor}, и с момента загрузки система сама выходит в интернет.` : `У вас ${os}. С момента загрузки система сама выходит в интернет.`)
    },
    s6: {
      mark: {
        // unknown — места, которые страница не смогла прочитать; про них она не говорит «забыли».
        verdict: ({ cookie, kept, cacheKept, total, unknown = [] }) => {
          const tail = unknown.length ? ` Страница не может проверить: ${unknown.join(', ')} — метка может оставаться там.` : '';
          if (!kept.length) return `Ни одно место, которое страница может проверить, не хранит метку.${tail}`;
          if (cookie === 'kept' && kept.length === total) return `Метка на месте везде: вы ещё ничего не очистили. Очистите cookies этого сайта, как обычно, и обновите страницу.${tail}`;
          if (cookie === 'gone' && cacheKept && kept.length === 1) return `${unknown.length ? 'Cookie и хранилища, которые страница может проверить, очищены' : 'Cookies и хранилища сайта очищены'}, но кэш браузера всё ещё помнит, что вы здесь были. Трекер держит в кэше и своё число — в ETag файла — и возвращает из него cookie. Чтобы сайт вас забыл, очищайте вместе с cookies и его файлы в кэше.${tail}`;
          if (cookie === 'gone') return `Cookie больше нет, но метку всё ещё хранят: ${kept.join(', ')}. Трекер прочитал бы число оттуда и незаметно вернул бы cookie на место — это и есть суперкуки.${cacheKept ? ' Чтобы сайт вас забыл, очищайте вместе с cookies и его файлы в кэше.' : ''}${tail}`;
          return `Метку хранят ${kept.length} из ${total} мест: ${kept.join(', ')}.${tail}`;
        }
      }
    }
  },

  thirdParty: {
    tests: {
      dns: {
        verdict: ({ kind, yours, same = [], public: pub = [], other = [] }) => {
          if (kind === 'noAnswer') return 'Сервис не ответил, или браузер не дал странице сделать проверочные запросы. Об утечке DNS эта проверка ничего не говорит.';
          if (kind === 'same') return `Адреса сайтов ищет та же сеть, через которую вы выходите в интернет${yours ? ` — ${yours}` : ''}. Если VPN включён, это его серверы, и утечки нет. Если выключен — это ваш провайдер: он видит, какие сайты вы открываете, как на шаге 5.`;
          if (kind === 'public') return `Адреса сайтов ищет публичный DNS-сервис: ${pub.join(', ')}. Это не утечка: так настроен ваш браузер, система или VPN. Но этот сервис видит, какие сайты вы открываете.`;
          if (kind === 'leak') return `Похоже, VPN включён (шаг 3), а адреса сайтов ищет другая сеть: ${other.join(', ')}. Если это не серверы вашего VPN, а ваш домашний провайдер, — это утечка DNS: он видит, какие сайты вы открываете, хотя трафик идёт через VPN.`;
          const known = [...(same.length ? [yours ? `сеть вашего адреса (${yours})` : 'сеть вашего адреса'] : []), ...pub];
          const lead = known.length ? `Кроме ${known.length > 1 ? known.join(' и ') : known[0]}, адреса сайтов ищет ещё и ${other.join(', ')}.` : `Адреса сайтов ищет не сеть вашего адреса${yours ? ` (${yours})` : ''}, а другая: ${other.join(', ')}.`;
          return `${lead} Если VPN выключен, это обычно DNS-серверы провайдера или роутера, и всё в порядке. Если VPN включён — это утечка: эта сеть видит, какие сайты вы открываете, в обход VPN.`;
        }
      },
      ipv6: {
        verdict: ({ kind, v6, v4 }) => {
          if (kind === 'noAnswer') return 'Сервис не ответил ни по IPv6, ни по IPv4. Есть ли у вас IPv6, эта проверка не узнала.';
          if (kind === 'none') return 'IPv6-адреса у вас нет, поэтому через IPv6 ничего не утечёт: сайты видят только IPv4-адрес.';
          if (kind === 'vpn') return `Похоже, VPN включён (шаг 3), а у вас есть IPv6-адрес ${v6}. Если VPN не поддерживает IPv6, это адрес вашего провайдера, и сайты с IPv6 видят его в обход VPN. Выключите VPN и проверьте ещё раз: если адрес тот же, это утечка — включите в VPN «блокировать IPv6» или выключите IPv6 в настройках сети.`;
          return `У вас два адреса: IPv6 ${v6} и IPv4 ${v4 || '—'}. Сайты, которые умеют IPv6, видят первый. Без VPN это нормально. Когда включите VPN, проверьте ещё раз: IPv6-адрес должен смениться или пропасть. Если он остался прежним, VPN пропускает IPv6 мимо себя.`;
        }
      },
      stun: {
        verdict: ({ kind, ips = [], seen = [] }) => {
          if (kind === 'noAnswer') return 'Сервер STUN не ответил. Так бывает, когда VPN, сеть или настройки браузера не пропускают такие запросы, — тогда через WebRTC ничего не утечёт. Но так бывает и когда сервис недоступен, поэтому наверняка сказать нельзя.';
          if (kind === 'off') return 'В этом браузере WebRTC нет или он выключен: через него адрес не утечёт.';
          if (kind === 'match') return `Через WebRTC сайт узнаёт тот же адрес, что и обычным путём: ${ips.join(', ')}. Утечки нет.`;
          if (kind === 'unchecked') return `Через WebRTC виден адрес ${ips.join(', ')}, но сравнить его не с чем: другие сервисы не ответили. Сравните его с адресом на шаге 3.`;
          return `Через WebRTC любой сайт может узнать адрес ${ips.join(', ')}, а обычным путём сайты видят ${seen.join(', ')}. Если VPN включён, это классическая утечка: ваш настоящий адрес виден в обход VPN. Без VPN так бывает у мобильных операторов, у которых несколько внешних адресов.`;
        }
      }
    }
  },

  trackers: {
    verdict: (blocked, total) => {
      if (blocked >= 3) return `Блокировщик на месте: ${blocked} из ${total} проверок пройдено.`;
      if (blocked >= 1) return `Частичная защита: ${blocked} из ${total}. Приманки, которые остались на месте, на обычном сайте были бы живыми счётчиками.`;
      return `Ничего не заблокировано (0 из ${total}). На обычном сайте все счётчики и пиксели сработали бы.`;
    }
  },

  shareUrl: CANONICAL_URL
});
