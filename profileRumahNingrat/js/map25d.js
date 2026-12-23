// Peta Lokasi 2.5D Rumah Ningrat — Lazy-Loaded ES Module
/* =========================================
   SECTION: PETA LOKASI 2.5D FULLPAGE (MAPLIBRE GL JS)
========================================= */
export function initLokasiMap25D() {
    const mapContainer = document.getElementById('rnMapCanvas');
    const mapSection = document.getElementById('lokasi-peta');
    if (!mapContainer || typeof window.maplibregl === 'undefined') return;

    const LOCATIONS = [
        // BEKASI
        {
            code: 'RN-01',
            city: 'bekasi',
            cityLabel: 'BEKASI',
            name: 'Rumah Ningrat Bekasi Utara',
            status: 'SUBSIDI',
            lng: 107.068,
            lat: -6.148,
            address: 'Kec. Babelan / Sukawangi, Kab. Bekasi, Jawa Barat',
            highlights: ['Akses mudah Tol Cibitung–Cilincing', 'Dekat Stasiun KRL Bekasi & kawasan industri', 'Gratis pagar depan & tembok belakang'],
        },
        {
            code: 'RN-02',
            city: 'bekasi',
            cityLabel: 'BEKASI',
            name: 'Rumah Ningrat Setu Bekasi',
            status: 'SUBSIDI',
            lng: 107.038,
            lat: -6.368,
            address: 'Koridor Setu – Cibarusah, Kab. Bekasi, Jawa Barat',
            highlights: ['15 menit ke kawasan industri MM2100 & EJIP', 'One gate system & keamanan 24 jam', 'Terintegrasi aplikasi Keluarga Ningrat'],
        },

        // SUBANG
        {
            code: 'RN-03',
            city: 'subang',
            cityLabel: 'SUBANG',
            name: 'Rumah Ningrat Subang',
            status: 'SUBSIDI & KOMERSIL',
            lng: 107.652,
            lat: -6.478,
            address: 'Koridor Kalijati – Pabuaran, Kab. Subang, Jawa Barat',
            highlights: ['Dekat Gerbang Tol Kalijati & jalur Patimban', 'Lingkungan asri dengan fasilitas olahraga', 'Hunian siap huni 2 kamar tidur'],
        },

        // INDRAMAYU
        {
            code: 'RN-04',
            city: 'indramayu',
            cityLabel: 'INDRAMAYU',
            name: 'Rumah Ningrat Indramayu',
            status: 'SUBSIDI',
            lng: 108.322,
            lat: -6.332,
            address: 'Kec. Sindang / Pasekan, Kab. Indramayu, Jawa Barat',
            highlights: ['Dekat pusat pemerintahan & kampus Indramayu', 'Row jalan lingkungan lebar dan bebas banjir', 'Gratis pagar depan & tembok belakang'],
        },
        {
            code: 'RN-05',
            city: 'indramayu',
            cityLabel: 'INDRAMAYU',
            name: 'Rumah Ningrat Jatibarang',
            status: 'SUBSIDI',
            lng: 108.362,
            lat: -6.512,
            address: 'Koridor Jatibarang – Kertasemaya, Kab. Indramayu',
            highlights: ['Dekat Stasiun Jatibarang & jalur utama Pantura', 'Keamanan 24 jam dengan Live CCTV kawasan', 'Taman bermain anak & area komunal'],
        },

        // MAJALENGKA
        {
            code: 'RN-06',
            city: 'majalengka',
            cityLabel: 'MAJALENGKA',
            name: 'Rumah Ningrat Kadipaten – Kertajati',
            status: 'SUBSIDI & KOMERSIL',
            lng: 108.168,
            lat: -6.774,
            address: 'Koridor Kadipaten – Kertajati, Kab. Majalengka',
            highlights: ['15 menit ke Bandara Internasional Kertajati (BIJB)', 'Akses cepat Gerbang Tol Cipali & Cisumdawu', 'Potensi nilai investasi kawasan berkembang'],
        },
        {
            code: 'RN-07',
            city: 'majalengka',
            cityLabel: 'MAJALENGKA',
            name: 'Rumah Ningrat Majalengka',
            status: 'SUBSIDI',
            lng: 108.236,
            lat: -6.824,
            address: 'Kec. Cigasong / Majalengka Kota, Kab. Majalengka',
            highlights: ['Dekat pusat kota, RSUD, dan fasilitas pendidikan', 'Desain fasad modern minimalis', 'Siap huni lengkap pagar & carport'],
        },

        // CIREBON
        {
            code: 'RN-08',
            city: 'cirebon',
            cityLabel: 'CIREBON',
            name: 'Rumah Ningrat Trusmi',
            status: 'SUBSIDI & KOMERSIL',
            lng: 108.504,
            lat: -6.706,
            address: 'Jl. Haji Abbas No. 14, Trusmi, Kec. Weru, Kab. Cirebon',
            highlights: ['5 menit ke Gerbang Tol Plumbon', 'Dekat pusat wisata Batik Trusmi & kantor pusat RN', 'Gratis pagar depan & tembok belakang'],
        },
        {
            code: 'RN-09',
            city: 'cirebon',
            cityLabel: 'CIREBON',
            name: 'Rumah Ningrat Sumber',
            status: 'SUBSIDI',
            lng: 108.481,
            lat: -6.748,
            address: 'Kawasan Sumber, Kec. Sumber, Kab. Cirebon',
            highlights: ['Dekat pusat perkantoran Pemkab Cirebon', 'Lingkungan tenang & mudah diakses transportasi umum', 'Keamanan 24 jam + aplikasi Keluarga Ningrat'],
        },
        {
            code: 'RN-10',
            city: 'cirebon',
            cityLabel: 'CIREBON',
            name: 'Rumah Ningrat Ciperna',
            status: 'KOMERSIL',
            lng: 108.534,
            lat: -6.772,
            address: 'Ciperna, Kec. Talun, Kab. Cirebon',
            highlights: ['3 menit ke Gerbang Tol Ciperna', 'Kawasan sejuk perbukitan Cirebon Selatan', 'Tata ruang modern dengan carport pribadi'],
        },
        {
            code: 'RN-11',
            city: 'cirebon',
            cityLabel: 'CIREBON',
            name: 'Rumah Ningrat Mundu',
            status: 'SUBSIDI',
            lng: 108.578,
            lat: -6.752,
            address: 'Kec. Mundu, Kab. Cirebon, Jawa Barat',
            highlights: ['10 menit ke pusat Kota Cirebon & Stasiun Prujakan', 'Akses langsung jalur Pantura & tol', 'Fasilitas taman bermain & ruang warga'],
        },
        {
            code: 'RN-12',
            city: 'cirebon',
            cityLabel: 'CIREBON',
            name: 'Rumah Ningrat Gunung Jati',
            status: 'SUBSIDI',
            lng: 108.542,
            lat: -6.675,
            address: 'Kec. Gunung Jati / Klayan, Kab. Cirebon',
            highlights: ['10 menit ke pusat Kota Cirebon & Pelabuhan', 'Jalur utama Cirebon – Indramayu', 'Gratis pagar depan & tembok belakang'],
        },
        {
            code: 'RN-13',
            city: 'cirebon',
            cityLabel: 'CIREBON',
            name: 'Rumah Ningrat Arjawinangun',
            status: 'SUBSIDI',
            lng: 108.422,
            lat: -6.632,
            address: 'Koridor Arjawinangun – Panguragan, Kab. Cirebon',
            highlights: ['Dekat Stasiun Arjawinangun & RSUD Arjawinangun', 'Akses cepat ke Gerbang Tol Palimanan', 'Gratis pagar depan & tembok belakang'],
        },
        {
            code: 'RN-14',
            city: 'cirebon',
            cityLabel: 'CIREBON',
            name: 'Rumah Ningrat Cirebon Timur',
            status: 'SUBSIDI',
            lng: 108.735,
            lat: -6.865,
            address: 'Koridor Babakan – Ciledug, Kab. Cirebon Timur',
            highlights: ['Dekat jalur industri Cirebon Timur & Tol Kanci', 'Dekat pasar tradisional & fasilitas kesehatan', 'One gate system & CCTV 24 jam'],
        },

        // KUNINGAN
        {
            code: 'RN-15',
            city: 'kuningan',
            cityLabel: 'KUNINGAN',
            name: 'Rumah Ningrat Kuningan',
            status: 'SUBSIDI',
            lng: 108.498,
            lat: -6.862,
            address: 'Koridor Cilimus – Cigandamekar, Kab. Kuningan',
            highlights: ['Udara sejuk dengan panorama Gunung Ciremai', 'Jalur utama penghubung Cirebon – Kuningan', 'Hunian komersil rasa subsidi siap huni'],
        },

        // KENDAL
        {
            code: 'RN-16',
            city: 'kendal',
            cityLabel: 'KENDAL',
            name: 'Rumah Ningrat Kendal Karangsari',
            status: 'SUBSIDI',
            lng: 110.206,
            lat: -6.906,
            address: 'Karangsari, Kec. Kendal, Kab. Kendal, Jawa Tengah',
            highlights: ['Dekat Kawasan Industri Kendal (KIK) & pusat kota', 'Akses cepat Tol Semarang–Batang', 'Gratis pagar depan & tembok belakang'],
        },
        {
            code: 'RN-17',
            city: 'kendal',
            cityLabel: 'KENDAL',
            name: 'Rumah Ningrat Kendal Pegandon',
            status: 'SUBSIDI',
            lng: 110.145,
            lat: -6.968,
            address: 'Penandon, Kec. Pegandon, Kab. Kendal, Jawa Tengah',
            highlights: ['Dekat akses Tol Weleri & jalur Pantura', 'Lingkungan rapi, aman, dan ramah keluarga', 'Terhubung penuh dengan aplikasi Keluarga Ningrat'],
        },
    ];

    const isMobile = () => window.innerWidth <= 768;
    const DEFAULT_VIEW = {
        center: [108.62, -6.62],
        zoom: isMobile() ? 6.2 : 7.65,
        pitch: 48,
        bearing: -6,
    };

    const PRIMARY_VECTOR_STYLE = 'https://basemaps.cartocdn.com/gl/positron-gl-style/style.json';
    const RASTER_FALLBACK_STYLE = {
        version: 8,
        sources: {
            'carto-light-raster': {
                type: 'raster',
                tiles: [
                    'https://a.basemaps.cartocdn.com/light_all/{z}/{x}/{y}@2x.png',
                    'https://b.basemaps.cartocdn.com/light_all/{z}/{x}/{y}@2x.png',
                    'https://c.basemaps.cartocdn.com/light_all/{z}/{x}/{y}@2x.png',
                ],
                tileSize: 256,
                attribution: '&copy; OpenStreetMap contributors &copy; CARTO',
            },
        },
        layers: [
            {
                id: 'rn-bg-fallback',
                type: 'background',
                paint: { 'background-color': '#E9EEF3' },
            },
            {
                id: 'rn-raster-basemap',
                type: 'raster',
                source: 'carto-light-raster',
                paint: {
                    'raster-saturation': -0.55,
                    'raster-contrast': 0.08,
                    'raster-brightness-min': 0.04,
                    'raster-opacity': 0.96,
                },
            },
        ],
    };

    const map = new window.maplibregl.Map({
        container: mapContainer,
        style: PRIMARY_VECTOR_STYLE,
        center: DEFAULT_VIEW.center,
        zoom: DEFAULT_VIEW.zoom,
        pitch: DEFAULT_VIEW.pitch,
        bearing: DEFAULT_VIEW.bearing,
        maxPitch: 68,
        minZoom: 5.5,
        maxZoom: 17,
        scrollZoom: false,
        attributionControl: false,
    });

    map.addControl(new window.maplibregl.AttributionControl({ compact: true }), 'bottom-left');

    let usingFallback = false;
    let vectorErrorCount = 0;
    let hasLoadedVectorTiles = false;

    const activateRasterFallback = (reason) => {
        if (usingFallback) return;
        usingFallback = true;
        console.warn('[RN MapLibre] Beralih ke basemap raster CARTO fallback:', reason);
        map.setStyle(RASTER_FALLBACK_STYLE);
    };

    map.on('error', (e) => {
        const err = e?.error || e;
        const msg = err?.message || String(err || 'Unknown MapLibre error');
        console.warn('[RN MapLibre Error]', msg, e);

        if (!usingFallback) {
            vectorErrorCount += 1;
            const isStyleOrNetworkErr =
                !hasLoadedVectorTiles &&
                (vectorErrorCount >= 3 || /failed to fetch|network|cors|404|403|50\d|style/i.test(msg));
            if (isStyleOrNetworkErr) {
                activateRasterFallback(msg);
            }
        }
    });

    map.on('sourcedata', (e) => {
        if (!usingFallback && e.sourceId && e.isSourceLoaded && e.sourceDataType !== 'metadata') {
            hasLoadedVectorTiles = true;
        }
    });

    const fallbackTimer = setTimeout(() => {
        if (!usingFallback && !hasLoadedVectorTiles && !map.areTilesLoaded()) {
            activateRasterFallback('Timeout memuat tile vector utama');
        }
    }, 6500);

    map.once('load', () => {
        map.resize();
    });

    map.once('idle', () => {
        clearTimeout(fallbackTimer);
    });

    map.on('style.load', () => {
        if (usingFallback) return;

        const styleObj = map.getStyle();
        const layers = styleObj?.layers || [];
        let buildingSource = null;
        let buildingSourceLayer = null;

        layers.forEach((layer) => {
            const id = layer.id.toLowerCase();
            try {
                if (layer.type === 'background') {
                    map.setPaintProperty(layer.id, 'background-color', '#E9EEF3');
                } else if (layer.type === 'fill') {
                    if (id.includes('water_shadow')) {
                        map.setPaintProperty(layer.id, 'fill-color', '#BFD1E2');
                    } else if (id.includes('water')) {
                        map.setPaintProperty(layer.id, 'fill-color', '#C9D9E8');
                    } else if (
                        id.includes('park') ||
                        id.includes('grass') ||
                        id.includes('wood') ||
                        id.includes('forest') ||
                        id.includes('landcover') ||
                        id.includes('green')
                    ) {
                        map.setPaintProperty(layer.id, 'fill-color', '#DAE5E2');
                    } else if (id.includes('building')) {
                        buildingSource = layer.source;
                        buildingSourceLayer = layer['source-layer'];
                        map.setPaintProperty(layer.id, 'fill-color', '#DCE4EE');
                    } else if (id.includes('landuse') || id.includes('residential') || id.includes('urban')) {
                        map.setPaintProperty(layer.id, 'fill-color', '#F1F5F9');
                    }
                } else if (layer.type === 'line') {
                    if (id.includes('water') || id.includes('river')) {
                        map.setPaintProperty(layer.id, 'line-color', '#C2D4E4');
                    } else if (
                        id.includes('motorway') ||
                        id.includes('trunk') ||
                        id.includes('primary') ||
                        id.includes('highway')
                    ) {
                        map.setPaintProperty(layer.id, 'line-color', '#94A3B8');
                    } else if (
                        id.includes('road') ||
                        id.includes('street') ||
                        id.includes('secondary') ||
                        id.includes('tertiary') ||
                        id.includes('rail')
                    ) {
                        map.setPaintProperty(layer.id, 'line-color', '#CBD5E1');
                    } else if (id.includes('boundary') || id.includes('admin')) {
                        map.setPaintProperty(layer.id, 'line-color', '#94A3B8');
                    }
                } else if (layer.type === 'symbol') {
                    const hasText = Boolean(layer.layout && layer.layout['text-field']);
                    if (hasText) {
                        map.setPaintProperty(layer.id, 'text-color', '#273240');
                        map.setPaintProperty(layer.id, 'text-halo-color', '#F4F7FA');
                        map.setPaintProperty(layer.id, 'text-halo-width', 1.4);
                    }
                }
            } catch (err) {
                console.warn(`[RN MapLibre] Skip recolor layer "${layer.id}":`, err?.message || err);
            }
        });

        const lowSpecDevice = isMobile() || (typeof navigator.deviceMemory === 'number' && navigator.deviceMemory <= 4);
        if (!lowSpecDevice && buildingSource && buildingSourceLayer && !map.getLayer('rn-3d-buildings')) {
            try {
                const firstSymbol = layers.find((l) => l.type === 'symbol')?.id;
                map.addLayer(
                    {
                        id: 'rn-3d-buildings',
                        source: buildingSource,
                        'source-layer': buildingSourceLayer,
                        type: 'fill-extrusion',
                        minzoom: 13,
                        paint: {
                            'fill-extrusion-color': '#DCE4EE',
                            'fill-extrusion-height': ['coalesce', ['get', 'render_height'], ['get', 'height'], 10],
                            'fill-extrusion-base': ['coalesce', ['get', 'render_min_height'], ['get', 'min_height'], 0],
                            'fill-extrusion-opacity': 0.85,
                        },
                    },
                    firstSymbol
                );
            } catch (err) {
                console.warn('[RN MapLibre] Gagal menambahkan layer rn-3d-buildings:', err?.message || err);
            }
        }
    });

    if (mapSection && typeof IntersectionObserver !== 'undefined') {
        const mapVisibilityObserver = new IntersectionObserver(
            (entries) => {
                if (entries[0]?.isIntersecting) {
                    map.resize();
                    map.triggerRepaint();
                }
            },
            { threshold: 0.05 }
        );
        mapVisibilityObserver.observe(mapSection);
    }

    if (typeof ResizeObserver !== 'undefined') {
        const mapResizeObserver = new ResizeObserver(() => {
            map.resize();
        });
        mapResizeObserver.observe(mapContainer);
    }

    mapContainer.addEventListener(
        'wheel',
        (e) => {
            if (e.ctrlKey || e.metaKey) {
                e.preventDefault();
                if (!map.scrollZoom.isEnabled()) map.scrollZoom.enable();
            } else if (map.scrollZoom.isEnabled()) {
                map.scrollZoom.disable();
            }
        },
        { capture: true, passive: false }
    );

    // Elemen UI Drawer & Kontrol
    const drawer = document.getElementById('rnMapDrawer');
    const drawerCode = document.getElementById('rnDrawerCode');
    const drawerCity = document.getElementById('rnDrawerCity');
    const drawerBadge = document.getElementById('rnDrawerBadge');
    const drawerTitle = document.getElementById('rnDrawerTitle');
    const drawerAddress = document.getElementById('rnDrawerAddress');
    const drawerCoords = document.getElementById('rnDrawerCoords');
    const drawerScheme = document.getElementById('rnDrawerScheme');
    const drawerHighlights = document.getElementById('rnDrawerHighlights');
    const drawerCta = document.getElementById('rnDrawerCta');
    const drawerMaps = document.getElementById('rnDrawerMaps');
    const drawerClose = document.getElementById('rnDrawerClose');
    const filterBtns = document.querySelectorAll('.rn-filter-btn');
    const togglePitchBtn = document.getElementById('rnTogglePitch');
    const pitchLabel = document.getElementById('rnPitchLabel');

    let activeLocation = null;
    const markers = [];

    const closeDrawer = () => {
        drawer?.classList.remove('is-open');
        drawer?.setAttribute('aria-hidden', 'true');
        mapSection?.classList.remove('has-drawer');
        markers.forEach((m) => m.el.classList.remove('is-active'));
        activeLocation = null;
    };

    const resetCameraView = () => {
        const activeBtn = document.querySelector('.rn-filter-btn.is-active');
        const selectedCity = activeBtn?.dataset.city || 'all';
        const visibleItems = LOCATIONS.filter((item) => selectedCity === 'all' || item.city === selectedCity);

        if (selectedCity === 'all' || visibleItems.length === 0) {
            map.flyTo({
                ...DEFAULT_VIEW,
                padding: { top: 0, bottom: 0, left: 0, right: 0 },
                duration: 1100,
            });
        } else if (visibleItems.length === 1) {
            map.flyTo({
                center: [visibleItems[0].lng, visibleItems[0].lat],
                zoom: 11.5,
                pitch: 52,
                bearing: -10,
                padding: { top: 0, bottom: 0, left: 0, right: 0 },
                duration: 1100,
            });
        } else {
            const bounds = new window.maplibregl.LngLatBounds();
            visibleItems.forEach((v) => bounds.extend([v.lng, v.lat]));
            map.fitBounds(bounds, {
                padding: { top: 120, bottom: 90, left: 90, right: 90 },
                pitch: 50,
                bearing: -8,
                maxZoom: 11.2,
                duration: 1100,
            });
        }
    };

    const selectLocation = (item, pinEl) => {
        activeLocation = item;
        markers.forEach((m) => m.el.classList.toggle('is-active', m.el === pinEl));

        if (drawerCode) drawerCode.textContent = item.code;
        if (drawerCity) drawerCity.textContent = item.cityLabel;
        if (drawerBadge) drawerBadge.textContent = item.status;
        if (drawerTitle) drawerTitle.textContent = item.name;
        if (drawerAddress) drawerAddress.textContent = item.address;
        if (drawerCoords) {
            drawerCoords.textContent = `${item.lat.toFixed(4)}°, ${item.lng.toFixed(4)}°`;
        }
        if (drawerScheme) {
            drawerScheme.textContent =
                item.status === 'SUBSIDI'
                    ? 'KPR Subsidi (FLPP)'
                    : item.status === 'KOMERSIL'
                        ? 'KPR Komersil & Cash'
                        : 'KPR Subsidi & Komersil';
        }
        if (drawerHighlights) {
            drawerHighlights.innerHTML = item.highlights.map((h) => `<li>${h}</li>`).join('');
        }
        if (drawerMaps) {
            drawerMaps.href = `https://www.google.com/maps/search/?api=1&query=${item.lat},${item.lng}`;
        }

        drawer?.classList.add('is-open');
        drawer?.setAttribute('aria-hidden', 'false');
        mapSection?.classList.add('has-drawer');

        map.flyTo({
            center: [item.lng, item.lat],
            zoom: 13.6,
            pitch: 58,
            bearing: -15,
            padding: isMobile() ? { bottom: 280, right: 0, top: 80 } : { right: 420, bottom: 0, top: 70 },
            duration: 1450,
            essential: true,
        });
    };

    LOCATIONS.forEach((item) => {
        const el = document.createElement('button');
        el.type = 'button';
        el.className = 'rn-pin';
        el.setAttribute('aria-label', `Lihat detail ${item.name}`);
        el.innerHTML = `
            <span class="rn-pin-pulse"></span>
            <span class="rn-pin-dot"></span>
            <span class="rn-pin-tooltip">${item.name}</span>
        `;

        el.addEventListener('click', (e) => {
            e.stopPropagation();
            selectLocation(item, el);
        });

        const marker = new window.maplibregl.Marker({ element: el, anchor: 'center' })
            .setLngLat([item.lng, item.lat])
            .addTo(map);

        markers.push({ item, marker, el });
    });

    map.on('click', () => {
        if (activeLocation) {
            closeDrawer();
            resetCameraView();
        }
    });

    drawerClose?.addEventListener('click', () => {
        closeDrawer();
        resetCameraView();
    });

    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && activeLocation) {
            closeDrawer();
            resetCameraView();
        }
    });

    filterBtns.forEach((btn) => {
        btn.addEventListener('click', () => {
            const selectedCity = btn.dataset.city || 'all';
            filterBtns.forEach((b) => {
                const isAct = b === btn;
                b.classList.toggle('is-active', isAct);
                b.setAttribute('aria-pressed', String(isAct));
            });

            closeDrawer();

            markers.forEach(({ item, el }) => {
                const show = selectedCity === 'all' || item.city === selectedCity;
                el.style.display = show ? 'grid' : 'none';
            });

            resetCameraView();
        });
    });

    togglePitchBtn?.addEventListener('click', () => {
        const isTilted = map.getPitch() > 15;
        const nextTilted = !isTilted;
        map.easeTo({
            pitch: nextTilted ? 52 : 0,
            bearing: nextTilted ? -8 : 0,
            duration: 650,
        });
        togglePitchBtn.classList.toggle('is-active', nextTilted);
        togglePitchBtn.setAttribute('aria-pressed', String(nextTilted));
        if (pitchLabel) pitchLabel.textContent = nextTilted ? '2.5D' : '2D';
    });

    document.getElementById('rnResetView')?.addEventListener('click', () => {
        closeDrawer();
        map.flyTo({
            ...DEFAULT_VIEW,
            padding: { top: 0, bottom: 0, left: 0, right: 0 },
            duration: 1300,
        });
        if (togglePitchBtn) {
            togglePitchBtn.classList.add('is-active');
            togglePitchBtn.setAttribute('aria-pressed', 'true');
        }
        if (pitchLabel) pitchLabel.textContent = '2.5D';
    });

    drawerCta?.addEventListener('click', () => {
        if (!activeLocation) return;
        const ctaSec = document.getElementById('konsultasi-cta');
        const wilayahInput = document.querySelector('.liquid-inline-input[data-field="wilayah"]');
        if (wilayahInput) {
            wilayahInput.value = `${activeLocation.name} (${activeLocation.cityLabel})`;
            wilayahInput.dispatchEvent(new Event('input', { bubbles: true }));
        }
        if (ctaSec) {
            ctaSec.scrollIntoView({ behavior: 'smooth' });
            setTimeout(() => wilayahInput?.focus(), 550);
        }
    });
}
