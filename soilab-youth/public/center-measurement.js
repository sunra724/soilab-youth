// Only load the Google tag on this application's public production host.
(() => {
  const { hostname, protocol, pathname } = location;
  const privatePath = /^\/(?:api|admin|morning\/voucher|morning\/access|unsubscribe|research\/review|newsletter\/confirm)(?:\/|$)/;
  const allowed = () => !privatePath.test(location.pathname)
    && !/[?&](?:email|token|code|secret|access_token)=/i.test(location.search);
  if (protocol !== 'https:' || hostname !== 'www.soilab-youth.kr' || !allowed()) return;

  const id = 'G-KR3RH3S8KX';
  window.dataLayer = window.dataLayer || [];
  window.gtag = function () { window.dataLayer.push(arguments); };
  const gtag = window.gtag;
  const options = { page_location: location.origin + location.pathname, page_referrer: '' };
  if (document.referrer) {
    try {
      const ref = new URL(document.referrer);
      options.page_referrer = ref.origin + (ref.origin === location.origin && !privatePath.test(ref.pathname) ? ref.pathname : '/');
    } catch { /* Don't forward an unparseable referrer. */ }
  }
  // Keep campaign attribution without forwarding arbitrary queries or contact details.
  const params = new URLSearchParams(location.search);
  for (const key of ['source', 'medium', 'campaign']) {
    const value = params.get('utm_' + key);
    if (value && /^[a-z][a-z0-9_-]{0,59}$/i.test(value)) {
      options['campaign_' + (key === 'campaign' ? 'name' : key)] = value;
    }
  }
  gtag('js', new Date());
  gtag('config', id, options);
  const script = document.createElement('script');
  script.async = true;
  script.src = 'https://www.googletagmanager.com/gtag/js?id=' + id;
  document.head.appendChild(script);

  // Use fixed event names only. Never attach href, form values or contact details.
  function clickName(url) {
    if (url.origin === 'https://radar.soilab-youth.kr' && url.pathname === '/library') return 'youth_radar_click';
    if (url.protocol === 'tel:') return 'phone_click';
    if (url.protocol === 'mailto:' && ['soilabcoop@gmail.com', 'tantan053@daum.net'].includes(url.pathname.toLowerCase())) return 'partnership_click';
    if (url.hostname === 'forms.gle' && url.pathname === '/ADcNkuMBENKfyuEi8') return 'casebook_click';
    if (url.hostname === 'csr.soilab-youth.kr') return 'csr_site_click';
    if (url.hostname === 'bridge.soilab-youth.kr') return 'program_guide_click';
    if (url.origin !== location.origin) return;
    if (url.pathname === '/research/support') return 'support_guide_click';
    if (url.pathname === '/partnership' && url.hash !== '#inquiry') return 'partnership_guide_click';
    if (url.pathname === '/newsletter' && url.hash === '#subscribe') return 'newsletter_signup_click';
    if (location.pathname.startsWith('/research') && /^\/series(?:\/|$)/.test(url.pathname)) return 'research_to_series';
  }
  document.addEventListener('click', (event) => {
    if (!allowed() || !(event.target instanceof Element)) return;
    const link = event.target.closest('a[href]');
    if (!link) return;
    let url;
    try { url = new URL(link.href, location.href); } catch { return; }
    const name = clickName(url);
    if (name) gtag('event', name, { page_location: location.origin + location.pathname });
  }, true);

  // A short-lived, non-identifying flag is set only by a successful subscription POST.
  if (pathname === '/newsletter/confirmed' && params.get('status') === 'done'
      && document.cookie.split('; ').includes('newsletter_completed=1')) {
    document.cookie = 'newsletter_completed=; Max-Age=0; Path=/newsletter/confirmed; Secure; SameSite=Lax';
    gtag('event', 'newsletter_subscribe');
  }
})();
