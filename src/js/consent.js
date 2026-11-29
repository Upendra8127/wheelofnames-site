// ============================================================================
// WHEEL OF NAMES USA - GDPR / CCPA COOKIE CONSENT CONTROLLER
// Zero-dependency safe DOM builder with Google Consent Mode v2 integration.
// ============================================================================
(function () {
    'use strict';

    if (typeof window === 'undefined' || typeof document === 'undefined') return;

    const STORAGE_KEY = 'wheel_cookie_consent';

    const I18N = {
        en: {
            title: 'Privacy & Cookie Preferences',
            body: 'We use essential local storage for your wheel settings and optional analytics cookies (Google Analytics) to improve site reliability and speed. Wheel entries stay in your browser.',
            policy: 'Privacy Policy',
            accept: 'Accept All',
            decline: 'Essential Only'
        },
        es: {
            title: 'Privacidad y Preferencias de Cookies',
            body: 'Usamos almacenamiento local esencial para tus ajustes y cookies analíticas opcionales (Google Analytics) para mejorar el sitio. Tus listas permanecen en tu navegador.',
            policy: 'Política de Privacidad',
            accept: 'Aceptar Todo',
            decline: 'Solo Esenciales'
        },
        pt: {
            title: 'Privacidade e Preferências de Cookies',
            body: 'Usamos armazenamento local essencial para suas configurações e cookies analíticos opcionais (Google Analytics) para melhorar o site. Suas listas ficam no seu navegador.',
            policy: 'Política de Privacidade',
            accept: 'Aceitar Tudo',
            decline: 'Apenas Essenciais'
        }
    };

    function getLang() {
        const path = (window.location && window.location.pathname) || '';
        if (path.startsWith('/es') || document.documentElement.lang === 'es') return 'es';
        if (path.startsWith('/pt') || document.documentElement.lang === 'pt') return 'pt';
        return 'en';
    }

    function readConsent() {
        try {
            return window.localStorage ? window.localStorage.getItem(STORAGE_KEY) : null;
        } catch (e) {
            return null;
        }
    }

    function writeConsent(val) {
        try {
            if (window.localStorage) window.localStorage.setItem(STORAGE_KEY, val);
        } catch (e) {}
    }

    function applyGoogleConsent(granted) {
        if (typeof window.gtag === 'function') {
            window.gtag('consent', 'update', {
                analytics_storage: granted ? 'granted' : 'denied',
                ad_storage: granted ? 'granted' : 'denied',
                ad_user_data: granted ? 'granted' : 'denied',
                ad_personalization: granted ? 'granted' : 'denied'
            });
        }
    }

    function removeBanner() {
        const el = document.getElementById('cookie-banner');
        if (el && el.parentNode) el.parentNode.removeChild(el);
    }

    function acceptCookies() {
        writeConsent('accepted');
        applyGoogleConsent(true);
        removeBanner();
    }

    function declineCookies() {
        writeConsent('declined');
        applyGoogleConsent(false);
        removeBanner();
    }

    function renderCookieBanner() {
        if (document.getElementById('cookie-banner')) return;
        const copy = I18N[getLang()] || I18N.en;

        const banner = document.createElement('div');
        banner.id = 'cookie-banner';
        banner.setAttribute('role', 'region');
        banner.setAttribute('aria-label', copy.title);
        banner.className = 'fixed bottom-0 left-0 right-0 bg-white/95 backdrop-blur-md border-t border-slate-200 shadow-2xl px-4 py-3.5 z-[99990]';

        const container = document.createElement('div');
        container.className = 'max-w-6xl mx-auto flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3';

        const textWrap = document.createElement('div');
        textWrap.className = 'text-xs sm:text-sm text-slate-700 leading-relaxed text-left';

        const strong = document.createElement('strong');
        strong.className = 'text-slate-900 font-bold mr-1.5';
        strong.textContent = copy.title + ':';
        textWrap.appendChild(strong);

        textWrap.appendChild(document.createTextNode(copy.body + ' '));

        const link = document.createElement('a');
        link.href = '/privacy-policy';
        link.className = 'underline font-bold text-indigo-600 hover:text-indigo-800 whitespace-nowrap';
        link.textContent = copy.policy;
        textWrap.appendChild(link);

        const btnWrap = document.createElement('div');
        btnWrap.className = 'flex items-center gap-2 shrink-0 w-full sm:w-auto justify-end';

        const declineBtn = document.createElement('button');
        declineBtn.type = 'button';
        declineBtn.id = 'cookie-decline-btn';
        declineBtn.className = 'px-3.5 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 border border-slate-300 text-xs font-bold rounded-xl transition cursor-pointer';
        declineBtn.textContent = copy.decline;
        declineBtn.addEventListener('click', declineCookies);

        const acceptBtn = document.createElement('button');
        acceptBtn.type = 'button';
        acceptBtn.id = 'cookie-accept-btn';
        acceptBtn.className = 'px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-black rounded-xl shadow-xs transition cursor-pointer';
        acceptBtn.textContent = copy.accept;
        acceptBtn.addEventListener('click', acceptCookies);

        btnWrap.appendChild(declineBtn);
        btnWrap.appendChild(acceptBtn);

        container.appendChild(textWrap);
        container.appendChild(btnWrap);
        banner.appendChild(container);
        document.body.appendChild(banner);
    }

    window.acceptCookies = acceptCookies;
    window.declineCookies = declineCookies;
    window.openCookiePreferences = renderCookieBanner;

    document.addEventListener('DOMContentLoaded', function () {
        const saved = readConsent();
        if (saved === 'accepted') {
            applyGoogleConsent(true);
        } else if (saved === 'declined') {
            applyGoogleConsent(false);
        } else {
            renderCookieBanner();
        }

        document.querySelectorAll('[data-open-cookie-preferences]').forEach(function (btn) {
            btn.addEventListener('click', function (e) {
                e.preventDefault();
                renderCookieBanner();
            });
        });
    });
})();
