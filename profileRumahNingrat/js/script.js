let THREE = null;
let gsapLoadPromise = null;

function loadExternalScript(src) {
    return new Promise((resolve, reject) => {
        const existing = document.querySelector(`script[src="${src}"]`);
        if (existing) {
            if (existing.dataset.loaded === '1') return resolve();
            existing.addEventListener('load', () => resolve(), { once: true });
            existing.addEventListener('error', reject, { once: true });
            return;
        }
        const s = document.createElement('script');
        s.src = src;
        s.async = true;
        s.onload = () => { s.dataset.loaded = '1'; resolve(); };
        s.onerror = reject;
        document.head.appendChild(s);
    });
}

function ensureGSAP() {
    if (typeof window.gsap !== 'undefined' && typeof window.ScrollTrigger !== 'undefined') {
        window.gsap.registerPlugin(window.ScrollTrigger);
        return Promise.resolve(window.gsap);
    }
    if (gsapLoadPromise) return gsapLoadPromise;
    gsapLoadPromise = loadExternalScript('https://cdn.jsdelivr.net/npm/gsap@3.12.5/dist/gsap.min.js')
        .then(() => loadExternalScript('https://cdn.jsdelivr.net/npm/gsap@3.12.5/dist/ScrollTrigger.min.js'))
        .then(() => {
            window.gsap.registerPlugin(window.ScrollTrigger);
            return window.gsap;
        });
    return gsapLoadPromise;
}

/* =========================================
   1. PRELOADER CURTAIN WIPE (PURE CSS) & DEFERRED HERO VIDEO
========================================= */
const curtain = document.getElementById('curtain');
const media = document.getElementById('heroMedia');

let heroVideoStarted = false;
function startHeroVideo() {
    if (heroVideoStarted) return;
    heroVideoStarted = true;
    const saveData = Boolean(navigator.connection && navigator.connection.saveData);
    const reduceMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (media?.tagName === 'VIDEO' && !saveData && !reduceMotion) {
        media.preload = 'auto';
        media.play().catch(() => { });
    }
}

const isDesktopInitial = window.matchMedia ? window.matchMedia('(min-width: 769px)').matches : true;

function scheduleHeroVideo() {
    const onInteract = () => {
        ['pointerdown', 'touchstart', 'scroll', 'mousemove', 'keydown'].forEach((ev) =>
            window.removeEventListener(ev, onInteract)
        );
        startHeroVideo();
    };
    ['pointerdown', 'touchstart', 'scroll', 'mousemove', 'keydown'].forEach((ev) =>
        window.addEventListener(ev, onInteract, { passive: true, once: true })
    );
    if (isDesktopInitial) {
        setTimeout(onInteract, 2500);
    }
}

document.body.classList.remove('is-loading');
if (curtain) {
    curtain.addEventListener('animationend', (e) => {
        if (e.target === curtain) curtain.style.visibility = 'hidden';
    }, { once: true });
}
scheduleHeroVideo();

/* =========================================
   2. HERO SCROLL PARALLAX (MULTI-LAYER, LAZY ON FIRST SCROLL)
========================================= */
let heroParallaxReady = false;
function initHeroParallax() {
    if (heroParallaxReady) return;
    heroParallaxReady = true;

    ensureGSAP().then((gsap) => {
        const heroParallax = gsap.timeline({
            scrollTrigger: {
                trigger: '#hero',
                start: 'top top',
                end: 'bottom top',
                scrub: true,
            },
        });

        heroParallax
            .to('#heroBg', { yPercent: 14, ease: 'none' }, 0)
            .to('#heroCenter', { y: -90, opacity: 0.15, ease: 'none' }, 0)
            .to('#heroBottom', { y: -45, opacity: 0.1, ease: 'none' }, 0)
            .to('#heroFade', { opacity: 0.55, ease: 'none' }, 0);
    }).catch(() => { });
}

if (window.scrollY > 0) {
    initHeroParallax();
} else {
    window.addEventListener('scroll', initHeroParallax, { passive: true, once: true });
}

let belowFoldBooted = false;
function bootBelowFold() {
    if (belowFoldBooted) return;
    belowFoldBooted = true;

/* =========================================
   3. SECTION 2: STATS BAR COUNT-UP & MASKING
========================================= */
const statsBar = document.querySelector('.stats-strip');
const statNumbers = document.querySelectorAll('.stat-number');
let statsAnimated = false;

const animateStats = () => {
    if (statsAnimated) return;
    statsAnimated = true;

    statNumbers.forEach((el) => {
        const target = parseInt(el.getAttribute('data-target'), 10);
        const suffix = el.getAttribute('data-suffix') || '';
        const duration = 1600;
        const startTime = performance.now();

        const update = (now) => {
            const elapsed = now - startTime;
            const progress = Math.min(elapsed / duration, 1);
            const eased = 1 - Math.pow(1 - progress, 3);
            const current = Math.floor(eased * target);
            el.textContent = current.toLocaleString('id-ID') + suffix;

            if (progress < 1) {
                requestAnimationFrame(update);
            } else {
                el.textContent = target.toLocaleString('id-ID') + suffix;
            }
        };
        requestAnimationFrame(update);
    });
};

if (statsBar) {
    const statsObserver = new IntersectionObserver((entries) => {
        entries.forEach((entry) => {
            if (entry.isIntersecting) {
                statsBar.classList.add('is-visible');
                animateStats();
            }
        });
    }, { threshold: 0.3 });

    statsObserver.observe(statsBar);
}

/* =========================================
   4. SECTION 3: MAKET 3D KOMPLEK RUMAH NINGRAT (LAZY MODULE)
========================================= */
(function initLazyMaket3D() {
    const scrollTrack = document.getElementById('scroll-track');
    if (!scrollTrack) return;

    let threeLoaded = false;
    const loadThreeAndStart = async () => {
        if (threeLoaded) return;
        threeLoaded = true;
        try {
            const [threeMod, maketMod] = await Promise.all([
                import('three'),
                import('./maket3d.js'),
            ]);
            THREE = threeMod;
            maketMod.bootstrap3D(THREE);
        } catch (err) {
            console.error('Gagal memuat modul Three.js:', err);
            const fb = document.getElementById('webglFallback');
            const msg = document.getElementById('fallbackMsg');
            if (msg) msg.textContent = `Gagal memuat modul 3D: ${err.message}`;
            if (fb) fb.classList.add('visible');
        }
    };

    const startObserver = () => {
        if (typeof IntersectionObserver !== 'undefined') {
            const lazy3DObserver = new IntersectionObserver(
                (entries, obs) => {
                    if (entries[0]?.isIntersecting) {
                        obs.disconnect();
                        loadThreeAndStart();
                    }
                },
                { rootMargin: '120px 0px' }
            );
            lazy3DObserver.observe(scrollTrack);
        } else {
            loadThreeAndStart();
        }
    };

    // Jangan muat Three.js saat initial load (scrollY === 0); aktifkan begitu user mulai scroll
    if (window.scrollY > 40) {
        startObserver();
    } else {
        const onFirstScroll = () => {
            if (window.scrollY > 40) {
                window.removeEventListener('scroll', onFirstScroll);
                startObserver();
            }
        };
        window.addEventListener('scroll', onFirstScroll, { passive: true });
    }
})();

/* =========================================
   5. SECTION 4: KEUNGGULAN & HOVER IMAGE REVEAL
========================================= */
(function initLazyKeunggulan() {
    const sec = document.getElementById('keunggulan');
    if (!sec) return;
    if (typeof IntersectionObserver !== 'undefined') {
        const obs = new IntersectionObserver(
            (entries, observer) => {
                if (entries[0]?.isIntersecting) {
                    observer.disconnect();
                    Promise.all([ensureGSAP(), import('./sections.js')]).then(([, m]) => m.initKeunggulanSection()).catch(() => { });
                }
            },
            { rootMargin: '350px 0px' }
        );
        obs.observe(sec);
    } else {
        Promise.all([ensureGSAP(), import('./sections.js')]).then(([, m]) => m.initKeunggulanSection()).catch(() => { });
    }
})();


(function initLazyLiquidCaret() {
    const ctaSection = document.getElementById('konsultasi-cta');
    if (!ctaSection) return;
    if (typeof IntersectionObserver !== 'undefined') {
        const obs = new IntersectionObserver(
            (entries, observer) => {
                if (entries[0]?.isIntersecting) {
                    observer.disconnect();
                    Promise.all([ensureGSAP(), import('./sections.js')]).then(([, m]) => m.initLiquidCaret({ color: '#125B9A' })).catch(() => { });
                }
            },
            { rootMargin: '400px 0px' }
        );
        obs.observe(ctaSection);
    } else {
        Promise.all([ensureGSAP(), import('./sections.js')]).then(([, m]) => m.initLiquidCaret({ color: '#125B9A' })).catch(() => { });
    }
})();

let maplibreLoadPromise = null;

function loadMapLibreAssets() {
    if (typeof window.maplibregl !== 'undefined') {
        return Promise.resolve();
    }
    if (maplibreLoadPromise) return maplibreLoadPromise;

    maplibreLoadPromise = new Promise((resolve, reject) => {
        const cssHref = 'https://cdn.jsdelivr.net/npm/maplibre-gl@4.7.1/dist/maplibre-gl.css';
        if (!document.querySelector(`link[href="${cssHref}"]`)) {
            const link = document.createElement('link');
            link.rel = 'stylesheet';
            link.href = cssHref;
            document.head.appendChild(link);
        }

        const scriptSrc = 'https://cdn.jsdelivr.net/npm/maplibre-gl@4.7.1/dist/maplibre-gl.js';
        const existingScript = document.querySelector(`script[src="${scriptSrc}"]`);
        if (existingScript) {
            existingScript.addEventListener('load', () => resolve(), { once: true });
            existingScript.addEventListener('error', (e) => reject(e), { once: true });
            return;
        }

        const script = document.createElement('script');
        script.src = scriptSrc;
        script.async = true;
        script.onload = () => resolve();
        script.onerror = (e) => reject(e);
        document.head.appendChild(script);
    });

    return maplibreLoadPromise;
}

const mapTriggerSection = document.getElementById('lokasi-peta');
if (mapTriggerSection && typeof IntersectionObserver !== 'undefined') {
    const lazyMapObserver = new IntersectionObserver(
        (entries, obs) => {
            if (entries[0]?.isIntersecting) {
                obs.disconnect();
                loadMapLibreAssets()
                    .then(() => import('./map25d.js')).then((m) => m.initLokasiMap25D())
                    .catch((err) => console.error('Gagal memuat MapLibre GL:', err));
            }
        },
        { rootMargin: '500px 0px' }
    );
    lazyMapObserver.observe(mapTriggerSection);
} else if (mapTriggerSection) {
    loadMapLibreAssets()
        .then(() => import('./map25d.js')).then((m) => m.initLokasiMap25D())
        .catch((err) => console.error('Gagal memuat MapLibre GL:', err));
}

/* =========================================
   SOFT MAGNET SNAP UNTUK SECTION PETA
========================================= */
(function initMapMagnetSnap() {
    const mapSec = document.getElementById('lokasi-peta');
    if (!mapSec) return;

    let snapTimer = null;
    let snapTween = null;
    let isNearMap = false;

    const cancelSnap = () => {
        clearTimeout(snapTimer);
        if (snapTween) {
            snapTween.kill();
            snapTween = null;
        }
    };

    const onScroll = () => {
        if (!isNearMap) return;
        clearTimeout(snapTimer);
        snapTimer = setTimeout(() => {
            if (!isNearMap) return;
            const rect = mapSec.getBoundingClientRect();
            const vh = window.innerHeight || 1;

            if (rect.top !== 0 && rect.top > -vh * 0.12 && rect.top < vh * 0.22 && typeof window.gsap !== 'undefined') {
                const targetY = window.scrollY + rect.top;
                const proxy = { y: window.scrollY };
                snapTween = window.gsap.to(proxy, {
                    y: targetY,
                    duration: 0.55,
                    ease: 'power3.out',
                    onUpdate: () => window.scrollTo({ top: proxy.y, behavior: 'instant' }),
                    onComplete: () => {
                        snapTween = null;
                    },
                });
            }
        }, 140);
    };

    if (typeof IntersectionObserver !== 'undefined') {
        const mapSnapObserver = new IntersectionObserver(
            (entries) => {
                const nowNear = Boolean(entries[0]?.isIntersecting);
                if (nowNear === isNearMap) return;
                isNearMap = nowNear;
                if (isNearMap) {
                    window.addEventListener('scroll', onScroll, { passive: true });
                    window.addEventListener('wheel', cancelSnap, { passive: true });
                    window.addEventListener('touchstart', cancelSnap, { passive: true });
                } else {
                    cancelSnap();
                    window.removeEventListener('scroll', onScroll);
                    window.removeEventListener('wheel', cancelSnap);
                    window.removeEventListener('touchstart', cancelSnap);
                }
            },
            { rootMargin: '300px 0px' }
        );
        mapSnapObserver.observe(mapSec);
    } else {
        isNearMap = true;
        window.addEventListener('wheel', cancelSnap, { passive: true });
        window.addEventListener('touchstart', cancelSnap, { passive: true });
        window.addEventListener('scroll', onScroll, { passive: true });
    }
})();

/* =========================================
   INTERACTIVE HALFTONE DOT-MATRIX FOOTER
========================================= */
(function initLazyFooter() {
    const footerEl = document.getElementById('rnFooter');
    if (!footerEl) return;
    if (typeof IntersectionObserver !== 'undefined') {
        const obs = new IntersectionObserver(
            (entries, observer) => {
                if (entries[0]?.isIntersecting) {
                    observer.disconnect();
                    import('./sections.js').then((m) => m.initInteractiveFooter()).catch(() => { });
                }
            },
            { rootMargin: '400px 0px' }
        );
        obs.observe(footerEl);
    } else {
        import('./sections.js').then((m) => m.initInteractiveFooter()).catch(() => { });
    }
})();
}

if (window.scrollY > 0) {
    bootBelowFold();
} else {
    window.addEventListener('scroll', bootBelowFold, { passive: true, once: true });
    window.addEventListener('hashchange', bootBelowFold, { once: true });
}
