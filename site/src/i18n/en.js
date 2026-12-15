// English strings of the page. Keys are the same in ru.js, en.js and uz.js; selftest.js checks that.
import { CANONICAL_URL } from '../config.js?v=4.7.1';

export default {
  // The words of the family chrome (the bar's menus, the skip link), as s.morgunov.tech says them.
  chrome: { skip: 'Skip to main content', changeLanguage: 'change language', changeTheme: 'Change colour theme' },
  theme: { modes: { light: 'Light', dark: 'Dark', auto: 'Auto', 'high-contrast': 'High contrast' } },
  meta: {
    title: 'Fingerprint — who learns what about you while you open a website',
    description: 'Six steps from opening your laptop to a loaded website: who learns what about you at each one, on your real data, and what to do about it.'
  },
  introTitle: 'Who learns what about you while you open a website',
  introRichHtml: /* html */`
      <section class="fp-section" lang="en" aria-labelledby="introTitle">
        <p>
          Between opening your laptop and a loaded web page, several companies learn something about you.
          This page walks through it step by step, on your real data: everything below is what your browser
          just handed to this site. Nothing is sent anywhere except what you trigger yourself with the buttons: at steps 3 and 6 and in the tests with third-party services.
        </p>
        <details>
          <summary class="intro-more">How this page handles your data</summary>
          <p>
            Everything is computed in your browser and never uploaded; no third party sees it. The service is free,
            with no ads and no sign-up. What does go out:
          </p>
          <ul class="fp-list">
            <li>On page load: a request for aggregate statistics to our server on Cloudflare.
              Like any server, it sees your IP address and browser.</li>
            <li>On the button at step 3: requests to our server. It shows your IP, provider and headers, and checks the IP
              through ipquery.io (ipinfo.io as fallback) and Google DNS. The report is kept under your IP for an hour;
              the anonymous statistics (browser, OS, country) do not include the IP. If our server is down, the browser asks
              public IP services directly (ipapi.co, freeipapi.com, ipify.org, myip.com).</li>
            <li>The fonts and stylesheets of the morgunov.tech design system come from s.morgunov.tech, the author's
              own site: like any server it sees your IP address and browser, but it sets no cookies and runs no
              analytics. Those requests carry nothing about your fingerprint.</li>
            <li>On “Leave a mark” at step 6: one random number, kept for a day in five places of your browser, to show
              which of them survive clearing cookies. It is sent nowhere; only the cookie copy goes, as every cookie does,
              with requests to this site’s server, which neither reads nor keeps it.</li>
            <li>On “Yes, run them” in the tests with third-party services, after step 6: requests to ipleak.net (the DNS leak
              test, a service of AirVPN), ipify (IPv6) and Cloudflare’s STUN server (WebRTC). They see your IP address and browser, and ipleak.net
              also the addresses of your DNS servers. Before the button the page contacts none of them; the consent is not stored.</li>
          </ul>
        </details>
      </section>
    `,

  stepLabel: n => `Step ${n} of 6`,
  labels: {
    who: 'Who learns this',
    measured: 'Measured right now',
    afterCheck: 'Appears after the check at step 3',
    notVisible: 'Not visible from a web page: this is how the system works',
    how: 'How it works',
    danger: 'Why it matters',
    action: 'What to do',
    nothingToDo: 'Nothing to do here'
  },

  parties: {
    nobody: 'Nobody yet',
    nobodyNote: 'but the browser will show this device passport to every site at step 6',
    osVendor: 'maker of the system',
    distro: 'the distribution’s community',
    distroNote: 'usually no telemetry',
    isp: 'your provider',
    ispUnknown: 'your internet provider',
    carrier: 'your mobile carrier',
    wifiOwner: 'the owner of the Wi-Fi router',
    wifiOwnerNote: 'home, office, café',
    everySite: 'every website',
    everySiteNote: 'sees your IP address',
    browserVendor: 'maker of the browser',
    extensions: 'your extensions',
    extensionsNote: 'see the content of pages',
    dns: 'the DNS server',
    dnsDefault: 'by default, your provider’s',
    cloudflare: 'Cloudflare',
    cloudflareNote: 'the network this site runs on',
    siteOwner: 'the site owner',
    siteOwnerNote: 'here, morgunov.tech',
    adNetworks: 'ad networks and analytics',
    adNetworksNote: 'none on this page; 10 to 30 on a typical site'
  },
  vendors: { apple: 'Apple', microsoft: 'Microsoft', google: 'Google', mozilla: 'Mozilla', brave: 'Brave Software', yandex: 'Yandex', opera: 'Opera', samsung: 'Samsung', vivaldi: 'Vivaldi', arc: 'The Browser Company' },

  rows: {
    device: 'Device', screen: 'Screen', gpu: 'Graphics card', memory: 'Memory', cores: 'Processor', battery: 'Battery', charging: ', charging',
    timezone: 'Time zone', languages: 'System languages', localTime: 'Time on the device',
    os: 'System', vendor: 'Maker', arch: 'Architecture',
    ip: 'Your IP address', isp: 'Provider', location: 'Where the IP places you', connection: 'Connection type', vpn: 'VPN or proxy', ipTimezone: 'Time zone of the IP',
    browser: 'Browser', blocker: 'Ad blocker', dnt: 'Do Not Track', gpc: 'Global Privacy Control', permissions: 'Granted permissions', cookies: 'Cookies', storage: 'Site storage',
    host: 'This site runs on', tls: 'Encryption version (TLS)', http: 'HTTP protocol', colo: 'Nearest network node',
    userAgent: 'User-Agent', acceptLanguage: 'Languages the browser asked for', clientHints: 'Client Hints', headerOrder: 'Headers in the request',
    canvas: 'Graphics fingerprint (Canvas)', audio: 'Audio fingerprint', webgl: 'Graphics card fingerprint (WebGL)', fonts: 'Fonts', webrtc: 'Address leak through WebRTC', thirdParty: 'Third-party resources on this page',
    detected: 'detected', notDetected: 'not detected', yes: 'yes', no: 'no', on: 'on', off: 'off', none: 'none', unknown: 'not reported',
    leak: 'an address is visible', safe: 'none found', notChecked: 'not checked', found: n => `${n} found`, mismatch: (ip, local) => `IP says ${ip}, device says ${local}`, same: 'matches the device',
    coresValue: n => `${n} cores`, memoryValue: n => `≈${n} GB`,
    fontsFound: n => `${n} ${n === 1 ? 'font' : 'fonts'}`
  },
  connection: { residential: 'home or office', mobile: 'mobile network', datacenter: 'data centre', vpn: 'VPN or proxy' },
  perms: { camera: 'camera', microphone: 'microphone', geolocation: 'location' },
  deviceNames: {
    androidFlagship: 'Android flagship smartphone', androidPhone: 'Android smartphone', androidTablet: 'Android tablet', androidDevice: 'Android device',
    windowsWorkstation: 'powerful Windows workstation', windowsPowerful: 'powerful Windows PC', windowsPc: 'Windows PC', windowsLaptop: 'Windows laptop', windowsBudget: 'budget Windows PC', linux: 'Linux system'
  },

  steps: {
    s1: {
      title: { laptop: 'You opened your laptop', phone: 'You unlocked your phone', tablet: 'You picked up your tablet', desktop: 'You switched on your computer' },
      subtitle: 'Before any internet, the device is already described: model, screen, memory, time zone, languages',
      how: 'A site needs no permission to read the screen size, the number of cores, the memory or the time zone: the browser hands them to any script. Each is a detail; together they are a recognisable device passport.',
      danger: 'The device passport gives away the class and price of your hardware. Shops and booking sites can show owners of expensive devices higher prices. The time zone and languages hint at where you live, even without an IP address.',
      action: 'This is ordinary data, and hiding it breaks websites. The one thing to remember: it goes to every site, unasked. Protection starts at step 4.'
    },
    s2: {
      title: 'The operating system started',
      lead: (os, vendor) => (vendor ? `You run ${os}. ${vendor} makes it, and from the moment it boots the system goes online on its own.` : `You run ${os}. From the moment it boots the system goes online on its own.`),
      how: 'The system checks for updates, syncs the clock, verifies the signatures of programs it launches (Apple), sends diagnostics (Microsoft, Google). The maker learns that the device is on, roughly where it is (from the Wi-Fi networks it sees) and its serial number.',
      danger: 'Not tracking in the everyday sense, but the maker holds an exact log of when and where the device went online. It is handed over on legal request and leaks in breaches.',
      action: {
        mac: 'System Settings → Privacy & Security → Analytics & Improvements: untick “Share Mac Analytics”.',
        ios: 'Settings → Privacy & Security → Analytics & Improvements: switch everything off.',
        windows: 'Settings → Privacy → Diagnostics & feedback: keep only the required data.',
        android: 'Settings → Google → All services → Usage & diagnostics: switch off.',
        chromeos: 'Settings → Privacy and security: turn off sending usage data.',
        linux: 'Usually nothing to switch off: most distributions send no telemetry.',
        other: 'Find “Diagnostics” or “Analytics” in the system settings and turn off data sharing.'
      }
    },
    s3: {
      title: { wifi: 'You joined a Wi-Fi network', cellular: 'You went online through your mobile carrier', other: 'You connected to the internet' },
      subtitle: 'The provider learns you are online and sees the address of every site you visit',
      check: {
        button: 'See what the provider sees',
        note: 'One request to our server on Cloudflare. Like any site, it sees your IP address and browser headers, asks ipquery.io and Google DNS who the address belongs to, and returns the answer to you. The report is kept under your IP for an hour; the anonymous statistics do not include the IP.',
        loading: 'Asking…',
        recheck: 'Check again',
        failed: 'The server did not answer. Try again later.'
      },
      how: 'The provider assigns your IP address and carries all your traffic. It cannot read encrypted pages, but it sees the names of sites: in DNS lookups and at the start of every connection (the SNI field). The owner of the Wi-Fi router sees the same.',
      danger: 'The log of addresses is kept for months or years: in many countries the law obliges the provider to. Sites use the IP to tell your country and city, change prices and availability, and anti-fraud systems link your actions across sites.',
      action: 'A VPN with an audited no-logs policy (Mullvad, ProtonVPN) hides site names from the provider, but moves the same trust to the VPN service. If a VPN is already on, pick a server in the country of your time zone: the mismatch gives the VPN away to sites.'
    },
    s4: {
      title: name => `You opened ${name}`,
      subtitle: 'The browser adds its own traits and settings to the device passport',
      how: 'The maker of the browser sees more than any site: your history, if sync is on, and every address checked against Safe Browsing. Extensions see the content of the pages they have access to. Sites see the version, the settings and the permissions you granted.',
      danger: 'A granted camera, microphone or location permission is used without asking again. A rare browser, an unusual set of extensions or Do Not Track switched on make you stand out by themselves: few people are set up that way.',
      action: {
        chrome: 'chrome://settings/content: revoke camera, microphone and location from sites that do not need them. Install uBlock Origin Lite from the Chrome Web Store.',
        firefox: 'Settings → Privacy & Security → Enhanced Tracking Protection: Strict. Install uBlock Origin. Turn on Global Privacy Control: about:config → privacy.globalprivacycontrol.enabled → true.',
        brave: 'Shields are already on. Check Settings → Shields → Block fingerprinting: Strict. Revoke spare permissions in brave://settings/content.',
        safari: 'Settings → Privacy → “Prevent cross-site tracking”. Install AdGuard for Safari from the App Store. Site permissions are under Settings → Websites.'
      }
    },
    s5: {
      title: 'You typed the site’s address',
      subtitle: 'Before the page opens, the site’s name goes to DNS and the browser introduces itself to the server',
      how: 'First the browser asks a DNS server for the site’s IP. By default that is the provider’s server, and it records every name. Then the browser opens an encrypted connection: the content is encrypted, but the site’s name in the first packet is open (SNI), and the connection parameters, the encryption version and cipher set, are one more trait of the browser.',
      danger: 'A DNS log is a map of interests. youtube.com, webmd.com, a job board, a flat-rental site in one evening tell a story without a single page being read. In some countries DNS logs are used for blocking.',
      action: 'Turn on DNS over HTTPS: Chrome → Settings → Privacy → Use secure DNS; Firefox → Settings → Privacy → DNS over HTTPS; Android → Settings → Network → Private DNS; iOS through a DoH profile. The provider stops seeing DNS lookups. It still sees the site name in SNI: only a VPN closes that.'
    },
    s6: {
      title: 'The site loaded',
      subtitle: 'The server got the request, the page ran its scripts: everything from steps 1–5 is now with the site',
      serverTitle: 'What the server got before any script ran',
      scriptsTitle: 'What this page’s scripts collected',
      baitTitle: 'Ad-blocker check',
      baitNote: 'Three bait elements on this page with the class names blockers hide, plus two browser signals. Nothing is loaded from anywhere.',
      mark: {
        title: 'Supercookie test: what survives clearing cookies',
        intro: 'Press the button to leave a mark: one random number in five places of your browser at once. Then clear this site’s cookies the way you usually do, come back to this tab and reload it: the page shows which places still remember you.',
        button: 'Leave a mark',
        remove: 'Remove the mark',
        stores: { cookie: 'Cookie', localStorage: 'localStorage', indexedDB: 'IndexedDB', cacheStorage: 'Cache Storage', httpCache: 'Browser cache' },
        kept: id => `Remembers ${id}`,
        keptVisit: 'Remembers the visit',
        gone: 'Forgot',
        unavailable: 'Not available',
        // unknown: the places the page could not read; it never says they forgot.
        verdict: ({ cookie, kept, cacheKept, total, unknown = [] }) => {
          const tail = unknown.length ? ` This page cannot check ${unknown.join(', ')}: the mark may still be there.` : '';
          if (!kept.length) return `No place this page can check keeps the mark.${tail}`;
          if (cookie === 'kept' && kept.length === total) return `Every place keeps the mark: nothing has been cleared yet. Clear this site’s cookies the way you usually do and reload the page.${tail}`;
          if (cookie === 'gone' && cacheKept && kept.length === 1) return `${unknown.length ? 'The cookie and the storage this page can check are cleared' : 'Cookies and the site’s storage are cleared'}, but the browser cache still remembers that you were here. A tracker keeps its number in the cache too, in a file’s ETag, and puts the cookie back from it. To make a site forget you, clear its cached files along with the cookies.${tail}`;
          if (cookie === 'gone') return `The cookie is gone, but the mark is still kept by: ${kept.join(', ')}. A tracker would read the number there and quietly put the cookie back: that is a supercookie.${cacheKept ? ' To make a site forget you, clear its cached files along with the cookies.' : ''}${tail}`;
          return `${kept.length} of ${total} places still keep the mark: ${kept.join(', ')}.${tail}`;
        },
        allGone: 'No place in this browser keeps a mark of this page. If you left one and then cleared the site’s data, everything was forgotten: that way of clearing leaves a supercookie nowhere to hide.',
        note: 'The mark is a random number and the time it was left. It lives in your browser for a day and is sent nowhere: the cookie goes, as every cookie does, to this site’s server, which neither reads nor keeps it, and the browser cache holds only an empty file, the fact of a visit. “Remove the mark” erases it everywhere but the cache: no web page can empty the cache, and this page stops reading that copy after a day.',
        limits: 'A tracker does the same with a number that stands for you: when you clear one place, it reads the number from another and writes it back. Through the cache it reads the number from a file’s ETag or from which of its files you already have. Not tested here: the HSTS and favicon tricks, which need dozens of subdomains and a server that reads you back; browsers have already limited some of them. Browsers now keep each site’s storage and cache apart, so a mark like this lets one site recognise you on its own pages, not follow you to others.'
      },
      how: 'Before any script, the server gets the User-Agent, the languages and the order of headers. Then scripts draw an invisible image and play a silent sound: the result depends on the graphics card and drivers, the same for you every time and different for others. That is how a site recognises you without cookies and after a cleared history.',
      danger: 'The same fingerprint on thousands of sites sharing one ad network adds up to a profile: interests, purchases, routes, health. Profiles are sold to data brokers, they leak, and they cannot be deleted.',
      action: {
        chrome: 'uBlock Origin Lite blocks the trackers. Chrome does not protect against fingerprinting: keep a second browser, Brave or Firefox, for sensitive tasks.',
        firefox: 'uBlock Origin plus about:config → privacy.resistFingerprinting → true: Firefox will give every site the same picture.',
        brave: 'Shields → Block fingerprinting: Strict. Brave adds noise to Canvas and audio, so the fingerprint changes from site to site.',
        safari: 'Safari partly protects against fingerprinting by itself. Add AdGuard for Safari against the trackers.'
      }
    }
  },

  // Tests with third-party services after step 6 (thirdparty.js, walk.js): only on their button.
  thirdParty: {
    label: 'Optional',
    title: 'Tests with third-party services',
    subtitle: 'Three classic leaks past a VPN',
    lead: 'The page found out everything above on its own. The three tests below cannot work that way: they need someone else’s server to say what it saw. They answer a question that matters if you use a VPN: does your computer give you away around it — through DNS, IPv6 or WebRTC?',
    servicesTitle: 'Who the page will ask',
    hosts: 'Addresses',
    policy: 'Privacy policy',
    services: {
      dns: { test: 'DNS leak test', sees: 'A service of AirVPN. Sees your IP address and browser, and the addresses of the DNS servers that look up sites for you. ipleak.net has no policy of its own; under AirVPN’s policy (the link here) IP addresses are not written to disk and stay in memory only as long as the service needs them.' },
      ipv6: { test: 'IPv6 test', sees: 'Sees your IP address — IPv6 and IPv4 — and browser. It says it logs nothing about visitors.' },
      stun: { test: 'WebRTC test', sees: 'The STUN server of Cloudflare, which also hosts this page. Sees your IP address: that is what it sends back.' }
    },
    button: 'Yes, run them',
    running: 'Checking…',
    rerun: 'Check again',
    note: 'Until you press it, the page contacts none of these services. Pressing is consent to this run only: it is stored nowhere, and after a reload the page asks again. The requests go without cookies and without this page’s address.',
    waiting: 'Waiting for an answer…',
    limits: 'These are checks, not a guarantee: a service can be wrong, and a VPN can behave differently on different networks. If a test found a leak, turn on the VPN’s leak protection (called “kill switch”, “block IPv6” or “custom DNS”) and check again.',
    tests: {
      dns: {
        title: 'DNS leak',
        yourIp: 'Your address as ipleak.net saw it',
        resolvers: 'Who looked up the sites',
        result: 'Result',
        badge: { noAnswer: 'No answer', same: 'No leak', public: 'No leak', other: 'Check this', leak: 'Looks like a leak' },
        verdict: ({ kind, yours, same = [], public: pub = [], other = [] }) => {
          if (kind === 'noAnswer') return 'The service did not answer, or the browser did not let the page make the test lookups. This test says nothing about a DNS leak.';
          if (kind === 'same') return `Site names are looked up by the same network you go online through${yours ? ` — ${yours}` : ''}. With a VPN on, those are its servers, and there is no leak. With it off, that is your provider: it sees which sites you open, as at step 5.`;
          if (kind === 'public') return `Site names are looked up by a public DNS service: ${pub.join(', ')}. That is not a leak: your browser, system or VPN is set up that way. But that service sees which sites you open.`;
          if (kind === 'leak') return `A VPN seems to be on (step 3), yet site names are looked up by another network: ${other.join(', ')}. If that is not your VPN’s servers but your home provider, this is a DNS leak: it sees which sites you open even though your traffic goes through the VPN.`;
          const known = [...(same.length ? [yours ? `your address’s network (${yours})` : 'your address’s network'] : []), ...pub];
          const lead = known.length ? `Besides ${known.join(' and ')}, site names are also looked up by ${other.join(', ')}.` : `Site names are looked up not by your address’s network${yours ? ` (${yours})` : ''} but by another: ${other.join(', ')}.`;
          return `${lead} With the VPN off, these are usually your provider’s or router’s DNS servers, and all is well. With a VPN on, this is a leak: that network sees which sites you open, around the VPN.`;
        }
      },
      ipv6: {
        title: 'IPv6 leak',
        result: 'Result',
        absent: 'none',
        badge: { noAnswer: 'No answer', none: 'No IPv6', both: 'IPv6 present', vpn: 'Check this' },
        verdict: ({ kind, v6, v4 }) => {
          if (kind === 'noAnswer') return 'The service answered neither over IPv6 nor over IPv4. This test could not tell whether you have IPv6.';
          if (kind === 'none') return 'You have no IPv6 address, so nothing can leak through IPv6: sites see only the IPv4 address.';
          if (kind === 'vpn') return `A VPN seems to be on (step 3), and you have an IPv6 address, ${v6}. If the VPN does not support IPv6, this is your provider’s address, and sites that speak IPv6 see it around the VPN. Turn the VPN off and check again: if the address is the same, it is a leak — turn on “block IPv6” in the VPN or turn IPv6 off in your network settings.`;
          return `You have two addresses: IPv6 ${v6} and IPv4 ${v4 || '—'}. Sites that speak IPv6 see the first. Without a VPN that is normal. When you turn a VPN on, check again: the IPv6 address should change or disappear. If it stays the same, the VPN lets IPv6 past itself.`;
        }
      },
      stun: {
        title: 'WebRTC leak',
        found: 'Address the STUN server saw',
        result: 'Result',
        badge: { noAnswer: 'No answer', off: 'WebRTC off', match: 'No leak', unchecked: 'Nothing to compare', leak: 'Looks like a leak' },
        verdict: ({ kind, ips = [], seen = [] }) => {
          if (kind === 'noAnswer') return 'The STUN server did not answer. That happens when a VPN, the network or the browser’s settings block such requests — then nothing leaks through WebRTC. But it also happens when the service is down, so this test cannot say for sure.';
          if (kind === 'off') return 'This browser has no WebRTC, or it is turned off: no address can leak through it.';
          if (kind === 'match') return `Through WebRTC a site learns the same address as the usual way: ${ips.join(', ')}. No leak.`;
          if (kind === 'unchecked') return `WebRTC shows the address ${ips.join(', ')}, but there is nothing to compare it with: the other services did not answer. Compare it with the address at step 3.`;
          return `Through WebRTC any site can learn the address ${ips.join(', ')}, while the usual way sites see ${seen.join(', ')}. With a VPN on, this is the classic leak: your real address shows around the VPN. Without a VPN this happens with mobile carriers that have several outside addresses.`;
        }
      }
    }
  },

  trackers: {
    pixel: { name: 'Bait for an ad pixel', blocked: 'Blocked', open: 'Not blocked' },
    analytics: { name: 'Bait for an analytics script', blocked: 'Blocked', open: 'Not blocked' },
    iframe: { name: 'Bait for an ad unit', blocked: 'Blocked', open: 'Not blocked' },
    dnt: { name: 'Do Not Track signal', blocked: 'On', open: 'Off' },
    gpc: { name: 'Global Privacy Control signal', blocked: 'On', open: 'Off' },
    verdict: (blocked, total) => {
      if (blocked >= 3) return `A blocker is in place: ${blocked} of ${total} checks passed.`;
      if (blocked >= 1) return `Partial protection: ${blocked} of ${total}. The baits left in place would be live trackers on an ordinary site.`;
      return `Nothing blocked (0 of ${total}). On an ordinary site every tracker and pixel would have fired.`;
    }
  },

  summary: {
    title: 'The sum: who learned what',
    lead: 'You have not typed a name or a password yet. Here is who already knows something about you:',
    parties: {
      os: vendor => `${vendor}: the device is on, its model and system version, its rough location`,
      isp: name => `${name}: your IP address, when you went online, the name of every site`,
      ispPending: 'Your provider: IP address, when you went online, the name of every site. Press the button at step 3 and its name appears here',
      browser: vendor => `${vendor}: browser version and settings; with sync on, your history`,
      dns: name => `The DNS server (${name}): the name of every site you opened`,
      cloudflare: 'Cloudflare: your IP, your browser and the fact of this request',
      site: items => `This site: all of the above plus the browser fingerprint (${items})`
    },
    checklistTitle: 'What to do, one thing per step',
    shareButton: 'Share',
    saveButton: 'Print / Save',
    share: {
      text: ({ device, parties, url }) => `While I opened one website from my ${device}, these learned about me: ${parties}. Check yourself in a minute: ${url}`,
      title: 'Who learns about you while you open a website',
      copied: 'Text copied',
      shared: 'Shared',
      error: 'Could not share. Copy the address by hand.',
      unavailable: 'Wait, the page is still collecting data'
    }
  },

  details: {
    title: 'Everything the browser handed over',
    groups: { device: 'Device', browser: 'Browser', network: 'Network', server: 'What the server saw', fingerprint: 'Fingerprints' },
    pending: 'appears after the check at step 3',
    copy: 'Click to copy',
    copied: 'Copied'
  },

  units: { gb: 'GB', yes: 'yes', no: 'no' },
  // The privacy line of the family footer. The footer itself is in the markup (index.html): name ·
  // year · the build mark on the left, this line on the right.
  machineNote: 'This page was machine-translated from Russian with the help of Tilmoch, so it may contain inaccuracies.',
  footerPrivacy: 'Everything is computed in your browser',
  footerThanks: 'Say thanks or report a bug',
  footerThanksHref: 'https://s.morgunov.tech/en/thanks',
  // What the page says about its own hosting: under the walk, not in the footer.
  pageNote: 'Hosted on Cloudflare.',
  footerVisits: n => `Checked ${n} times`,
  statVisitors: pct => `${pct}% of visitors`,
  errorMessage: msg => `Error: ${msg}`,
  shareUrl: CANONICAL_URL
};
