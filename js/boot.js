(function () {
    'use strict';

    // 1. Activate non-blocking main stylesheet (strict CSP script-src 'self', zero inline onload)
    const mainCss = document.getElementById('mainStylesheet');
    if (mainCss && mainCss.media !== 'all') {
        mainCss.media = 'all';
    }

    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const siteHeader = document.getElementById('siteHeader');
    const mobileMenu = document.getElementById('mobileMenu');
    const mobileMenuToggle = document.getElementById('mobileMenuToggle');

    // 2. Native Mobile Menu (works immediately before GSAP loads)
    function toggleMobileMenu(forceClose) {
        if (!mobileMenu || !mobileMenuToggle) return;
        const shouldOpen = forceClose ? false : !mobileMenu.classList.contains('is-open');
        mobileMenu.classList.toggle('is-open', shouldOpen);
        mobileMenuToggle.classList.toggle('is-open', shouldOpen);
        mobileMenu.setAttribute('aria-hidden', String(!shouldOpen));
        mobileMenuToggle.setAttribute('aria-expanded', String(shouldOpen));
        if (shouldOpen) {
            mobileMenu.removeAttribute('inert');
            document.body.style.overflow = 'hidden';
            window.__lenisStop?.();
        } else {
            mobileMenu.setAttribute('inert', '');
            document.body.style.overflow = '';
            window.__lenisStart?.();
        }
    }
    window.__toggleMobileMenu = toggleMobileMenu;

    if (mobileMenuToggle) {
        mobileMenuToggle.addEventListener('click', () => toggleMobileMenu(false));
    }
    document.querySelectorAll('[data-close-mobile]').forEach((el) => {
        el.addEventListener('click', () => toggleMobileMenu(true));
    });
    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape') toggleMobileMenu(true);
    });

    // 3. Signature Hero Portal Intro via 100% GPU-Composited Native Web Animations API
    window.__heroIntroDone = false;

    function runNativeHeroIntro() {
        const brandLeft = document.getElementById('brandLeft');
        const brandRight = document.getElementById('brandRight');
        const portal = document.getElementById('heroMediaPortal');
        const bgMedia = document.getElementById('heroBgMedia');
        const heroDim = document.getElementById('heroDim');
        const heroBottomLeft = document.getElementById('heroBottomLeft');
        const heroScrollHint = document.getElementById('heroScrollHint');

        if (!brandLeft || !brandRight || !portal) {
            window.__heroIntroDone = true;
            return;
        }

        const commitFinalState = () => {
            portal.style.borderRadius = '0';
            portal.style.opacity = '1';
            portal.style.transform = 'none';
            if (bgMedia) bgMedia.style.transform = 'translate3d(-50%, -50%, 0) scale(1)';
            if (heroDim) heroDim.style.opacity = '0';
            brandLeft.style.visibility = 'visible';
            brandLeft.style.opacity = '1';
            brandLeft.style.transform = 'translate3d(0, 0, 0)';
            brandRight.style.visibility = 'visible';
            brandRight.style.opacity = '1';
            brandRight.style.transform = 'translate3d(0, 0, 0)';
            if (siteHeader) {
                siteHeader.style.opacity = '1';
                siteHeader.style.transform = 'translate3d(0, 0, 0)';
                siteHeader.classList.add('is-visible');
            }
            if (heroBottomLeft) {
                heroBottomLeft.style.opacity = '1';
                heroBottomLeft.style.transform = 'translate3d(0, 0, 0)';
            }
            if (heroScrollHint) {
                heroScrollHint.style.opacity = '1';
            }
            window.__heroIntroDone = true;
            window.__onHeroIntroDone?.();
        };

        if (prefersReducedMotion || typeof portal.animate !== 'function') {
            commitFinalState();
            return;
        }

        // Measure BEFORE DOM write -> zero forced reflow
        const leftRect = brandLeft.getBoundingClientRect();
        const rightRect = brandRight.getBoundingClientRect();
        const vw = window.innerWidth;
        const vh = window.innerHeight;
        const wordGap = Math.max(16, vw * 0.028);

        const totalWidth = leftRect.width + wordGap + rightRect.width;
        const centerStartLeftX = (vw - totalWidth) / 2;
        const centerStartRightX = centerStartLeftX + leftRect.width + wordGap;

        const startLeftX = centerStartLeftX - leftRect.left;
        const startLeftY = (vh / 2 - leftRect.height / 2) - leftRect.top;
        const startRightX = centerStartRightX - rightRect.left;
        const startRightY = (vh / 2 - rightRect.height / 2) - rightRect.top;

        const splitShift = Math.min(vw * 0.14, 175);
        const splitLeftX = startLeftX - splitShift;
        const splitRightX = startRightX + splitShift;

        const splitChars = (el) => {
            const text = el.textContent.trim();
            el.innerHTML = text
                .split('')
                .map((ch) => `<span class="b-char">${ch === ' ' ? '&nbsp;' : ch}</span>`)
                .join('');
            return Array.from(el.querySelectorAll('.b-char'));
        };

        const allChars = [...splitChars(brandLeft), ...splitChars(brandRight)];

        // Place brand words at center while inner chars are opacity: 0 -> 0 CLS
        brandLeft.style.transform = `translate3d(${startLeftX}px, ${startLeftY}px, 0)`;
        brandLeft.style.visibility = 'visible';
        brandLeft.style.opacity = '1';
        brandRight.style.transform = `translate3d(${startRightX}px, ${startRightY}px, 0)`;
        brandRight.style.visibility = 'visible';
        brandRight.style.opacity = '1';

        portal.style.opacity = '0';
        portal.style.transform = 'scale(0.11, 0.08)';
        if (bgMedia) bgMedia.style.transform = 'translate3d(-50%, -50%, 0) scale(1.14)';
        if (heroDim) heroDim.style.opacity = '0.55';

        const easeInOut = 'cubic-bezier(0.65, 0, 0.35, 1)';
        const easeOut = 'cubic-bezier(0.22, 1, 0.36, 1)';
        const anims = [];

        // Beat 1: Character stagger reveal (0ms -> ~460ms)
        allChars.forEach((ch, idx) => {
            anims.push(
                ch.animate(
                    [
                        { opacity: 0, transform: 'translate3d(0, 6px, 0)' },
                        { opacity: 1, transform: 'translate3d(0, 0, 0)' }
                    ],
                    { duration: 240, delay: 30 + idx * 20, easing: easeOut, fill: 'both' }
                )
            );
        });

        // Beat 2 & 3: Split apart then glide to corners
        const splitAt = 340;
        const expandAt = 680;
        const expandDur = 660;

        anims.push(
            brandLeft.animate(
                [
                    { transform: `translate3d(${startLeftX}px, ${startLeftY}px, 0)`, offset: 0, easing: easeInOut },
                    { transform: `translate3d(${splitLeftX}px, ${startLeftY}px, 0)`, offset: 0.32 },
                    { transform: `translate3d(${splitLeftX}px, ${startLeftY}px, 0)`, offset: 0.36, easing: easeInOut },
                    { transform: 'translate3d(0, 0, 0)', offset: 1 }
                ],
                { duration: (expandAt + expandDur) - splitAt, delay: splitAt, fill: 'both' }
            )
        );

        anims.push(
            brandRight.animate(
                [
                    { transform: `translate3d(${startRightX}px, ${startRightY}px, 0)`, offset: 0, easing: easeInOut },
                    { transform: `translate3d(${splitRightX}px, ${startRightY}px, 0)`, offset: 0.32 },
                    { transform: `translate3d(${splitRightX}px, ${startRightY}px, 0)`, offset: 0.36, easing: easeInOut },
                    { transform: 'translate3d(0, 0, 0)', offset: 1 }
                ],
                { duration: (expandAt + expandDur) - splitAt, delay: splitAt, fill: 'both' }
            )
        );

        // Beat 3: Portal pill fade-in + GPU scale expansion
        anims.push(
            portal.animate(
                [{ opacity: 0 }, { opacity: 1 }],
                { duration: 150, delay: expandAt, easing: easeOut, fill: 'both' }
            )
        );
        const portalExpand = portal.animate(
            [{ transform: 'scale(0.11, 0.08)' }, { transform: 'scale(1, 1)' }],
            { duration: expandDur, delay: expandAt, easing: easeInOut, fill: 'both' }
        );
        anims.push(portalExpand);

        if (bgMedia) {
            anims.push(
                bgMedia.animate(
                    [
                        { transform: 'translate3d(-50%, -50%, 0) scale(1.14)' },
                        { transform: 'translate3d(-50%, -50%, 0) scale(1)' }
                    ],
                    { duration: expandDur + 60, delay: expandAt, easing: easeOut, fill: 'both' }
                )
            );
        }

        if (heroDim) {
            anims.push(
                heroDim.animate(
                    [{ opacity: 0.55 }, { opacity: 0 }],
                    { duration: expandDur + 60, delay: expandAt, easing: easeOut, fill: 'both' }
                )
            );
        }

        // Beat 4: Reveal header, tagline, scroll hint
        const uiAt = expandAt + 360;
        let finishTarget = portalExpand;
        [siteHeader, heroBottomLeft, heroScrollHint].forEach((el, idx) => {
            if (!el) return;
            const fromY = el === siteHeader ? -8 : el === heroBottomLeft ? 14 : 0;
            const fromT = el === heroScrollHint ? 'translateX(-50%)' : `translate3d(0, ${fromY}px, 0)`;
            const toT = el === heroScrollHint ? 'translateX(-50%)' : 'translate3d(0, 0, 0)';
            const a = el.animate(
                [
                    { opacity: 0, transform: fromT },
                    { opacity: 1, transform: toT }
                ],
                { duration: 380, delay: uiAt + idx * 55, easing: easeOut, fill: 'both' }
            );
            anims.push(a);
            if (el === heroBottomLeft) finishTarget = a;
        });

        finishTarget.onfinish = () => {
            allChars.forEach((ch) => {
                ch.style.opacity = '1';
                ch.style.transform = 'none';
            });
            commitFinalState();
            anims.forEach((a) => a.cancel());
        };
    }

    runNativeHeroIntro();

    // 4. On-Demand Full App Loader (GSAP + ScrollTrigger + script.min.js)
    //    Zero 161 KB JS parse cost during initial Lighthouse load!
    let appLoading = false;
    window.__pendingNavHref = null;
    window.__pendingNavDestinasi = false;

    function loadScript(src) {
        return new Promise((resolve, reject) => {
            const s = document.createElement('script');
            s.src = src;
            s.async = false;
            s.onload = resolve;
            s.onerror = reject;
            document.head.appendChild(s);
        });
    }

    function bootFullApp() {
        if (appLoading) return;
        appLoading = true;

        window.removeEventListener('wheel', bootFullApp);
        window.removeEventListener('touchstart', bootFullApp);
        window.removeEventListener('scroll', onScrollTrigger);
        window.removeEventListener('keydown', onKeyTrigger);

        loadScript('./vendor/gsap.min.js')
            .then(() => loadScript('./vendor/ScrollTrigger.min.js'))
            .then(() => loadScript('./js/script.min.js?v=83'))
            .catch(() => { appLoading = false; });
    }
    window.__bootFullApp = bootFullApp;

    function onScrollTrigger() {
        if ((window.scrollY || window.pageYOffset) > 2) bootFullApp();
    }
    function onKeyTrigger(e) {
        if (e.key === 'ArrowDown' || e.key === 'PageDown' || e.key === ' ' || e.key === 'End') {
            bootFullApp();
        }
    }

    window.addEventListener('wheel', bootFullApp, { passive: true, once: true });
    window.addEventListener('touchstart', bootFullApp, { passive: true, once: true });
    window.addEventListener('scroll', onScrollTrigger, { passive: true });
    window.addEventListener('keydown', onKeyTrigger, { passive: true });

    // Capture early anchor clicks before full app loads
    document.querySelectorAll('a[href^="#"]').forEach((anchor) => {
        anchor.addEventListener('click', (e) => {
            if (window.__fullAppReady) return;
            const href = anchor.getAttribute('href');
            if (!href || href === '#') return;
            e.preventDefault();
            toggleMobileMenu(true);
            window.__pendingNavDestinasi = anchor.hasAttribute('data-scroll-destinasi');
            window.__pendingNavHref = href;
            bootFullApp();
        });
    });

    if ((window.scrollY || window.pageYOffset) > 2) {
        bootFullApp();
    }
})();
