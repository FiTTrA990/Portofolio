// Set dynamic current year in footer & preloader
const yearNow = new Date().getFullYear();
document.getElementById('current-year').textContent = yearNow;
const preloaderYear = document.getElementById('preloader-year');
if (preloaderYear) preloaderYear.textContent = yearNow;

// Akaru-inspired Preloader with FITTRA wordmark fill
(function initPreloader() {
    const preloader = document.getElementById('preloader');
    const fillText = document.getElementById('preloader-fill');
    const barFill = document.getElementById('preloader-bar-fill');
    const percentLabel = document.getElementById('preloader-percent');

    if (!preloader || window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
        if (preloader) preloader.remove();
        document.body.classList.remove('is-preloading');
        document.body.classList.add('is-ready');
        return;
    }

    let progress = 0;
    let pageLoaded = document.readyState === 'complete';
    window.addEventListener('load', () => { pageLoaded = true; });

    function step() {
        const targetCap = pageLoaded ? 100 : 88;
        const increment = pageLoaded ? 4.2 : 1.8;
        progress = Math.min(targetCap, progress + increment);
        const pct = Math.round(progress);

        if (fillText) fillText.style.clipPath = `inset(0 ${100 - pct}% 0 0)`;
        if (barFill) barFill.style.transform = `scaleX(${pct / 100})`;
        if (percentLabel) percentLabel.textContent = `${String(pct).padStart(3, '0')}%`;

        if (pct < 100) {
            requestAnimationFrame(step);
        } else {
            setTimeout(() => {
                preloader.classList.add('is-done');
                document.body.classList.remove('is-preloading');
                document.body.classList.add('is-ready');
                setTimeout(() => preloader.remove(), 900);
            }, 220);
        }
    }

    requestAnimationFrame(step);
})();

// Mobile Drawer Toggle
const mobileBtn = document.getElementById('mobile-menu-btn');
const mobileMenu = document.getElementById('mobile-menu');

mobileBtn.addEventListener('click', () => {
    mobileMenu.classList.toggle('hidden');
});

// Close mobile drawer on link click
document.querySelectorAll('#mobile-menu a').forEach(link => {
    link.addEventListener('click', () => {
        mobileMenu.classList.add('hidden');
    });
});

// Form Submit Handler: opens user's email client with prefilled message
function handleFormSubmit(e) {
    e.preventDefault();
    const name = document.getElementById('name').value.trim();
    const email = document.getElementById('email').value.trim();
    const message = document.getElementById('message').value.trim();

    const subject = encodeURIComponent(`Portfolio Inquiry from ${name}`);
    const body = encodeURIComponent(`Name: ${name}\nEmail: ${email}\n\n${message}`);
    window.location.href = `mailto:fitravg5@gmail.com?subject=${subject}&body=${body}`;

    const toast = document.getElementById('toast-msg');
    toast.classList.remove('translate-y-32');
    document.getElementById('contact-form').reset();

    setTimeout(() => {
        toast.classList.add('translate-y-32');
    }, 4500);
}

/* -------------------------------------------------------------
   PROJECT MODALS LOGIC (UI/UX and Database)
   Optional fields per project:
   - images: [{ src, caption }]  screens shown as a horizontal strip
   - link:   URL of the Figma prototype ('' to hide the button)
------------------------------------------------------------- */
const projectModal = document.getElementById('project-modal');
const projectModalContent = document.getElementById('project-modal-content');

const projectDetails = {
    'uiux': {
        title: 'Fishing Pond Booking App',
        badge: 'UI/UX & Design',
        description: 'A mobile app redesign for finding and booking fishing ponds. The focus is on information that is visible at a glance (location, reviews, price) and one main action, "Booking Now", that always stays within thumb reach.',
        tech: ['Figma'],
        link: '',
        github: 'https://github.com/FiTTrA990/kailku.git',
        // Screens grouped by user flow. Edit the captions to explain your design decisions.
        sections: [
            {
                title: 'Get started',
                images: [
                    { src: 'images/uiux/login.png', caption: 'Login' },
                    { src: 'images/uiux/sign-up.png', caption: 'Sign up with profile picture' }
                ]
            },
            {
                title: 'Explore',
                images: [
                    { src: 'images/uiux/home-page.png', caption: 'Home: search and highlights' },
                    { src: 'images/uiux/recommendation-place.png', caption: 'Recommended fishing ponds' },
                    { src: 'images/uiux/information-place.png', caption: 'Pond detail: location, reviews and price on one screen' },
                    { src: 'images/uiux/event-page.png', caption: 'Fishing events' },
                    { src: 'images/uiux/buys-and-rent-fishing.png', caption: 'Buy or rent fishing gear' }
                ]
            },
            {
                title: 'Book and pay',
                images: [
                    { src: 'images/uiux/booking.png', caption: 'Booking: choose a spot' },
                    { src: 'images/uiux/virtual-account.png', caption: 'Virtual account payment' },
                    { src: 'images/uiux/payment.png', caption: 'Payment method and summary' }
                ]
            },
            {
                title: 'Review',
                images: [
                    { src: 'images/uiux/review-path-1.png', caption: 'Write a review with star rating' },
                    { src: 'images/uiux/review-respon.png', caption: 'Review submitted confirmation' }
                ]
            },
            {
                title: 'Account',
                images: [
                    { src: 'images/uiux/notifications-page.png', caption: 'Notifications' },
                    { src: 'images/uiux/profile-page.png', caption: 'Profile' }
                ]
            }
        ]
    },
    'database': {
        title: 'Student Management System',
        badge: 'Database & SQL Project',
        description: 'A robust database-driven software solution built for managing student academic records, GPA calculations, course enrollments, and faculty assignments with role-based user authentication.',
        tech: ['Database & SQL', 'Java', 'C++', 'Relational Schema', 'UI Interface'],
        github: 'https://github.com/FiTTrA990'
    }
};

let currentShots = [];   // every screen of the open project, in order
let lightboxIndex = 0;

// A project can use "sections" (grouped) or a plain "images" list.
function getSections(data) {
    if (data.sections) return data.sections.filter(sec => sec.images.length);
    if (data.images && data.images.length) return [{ title: '', images: data.images }];
    return [];
}

function openProjectModal(key) {
    const data = projectDetails[key];
    if (!data) return;

    currentShots = [];
    const sections = getSections(data).map(sec => {
        const shots = sec.images.map(s => {
            const idx = currentShots.push(s) - 1;
            return `
                <button type="button" class="phone-shot" onclick="openLightbox(${idx})">
                    <img src="${s.src}" alt="${s.caption}" loading="lazy" decoding="async" onerror="this.parentElement.remove()">
                    <span>${s.caption}</span>
                </button>`;
        }).join('');
        return `
            <div class="mt-6">
                ${sec.title ? `<h4 class="text-sm font-bold text-slate-900 mb-2">${sec.title} <span class="font-normal text-slate-500">(${sec.images.length})</span></h4>` : ''}
                <div class="phone-strip">${shots}</div>
            </div>`;
    }).join('');

    const count = currentShots.length
        ? `<p class="text-xs text-slate-500 mt-1">${currentShots.length} screens. Click a screen to enlarge it.</p>`
        : '';

    const link = data.link
        ? `<a href="${data.link}" target="_blank" rel="noopener" class="btn btn-solid"><i class="fa-brands fa-figma mr-2"></i>Open prototype in Figma</a>`
        : '';
    const github = data.github
        ? `<a href="${data.github}" target="_blank" rel="noopener" class="btn btn-solid"><i class="fa-brands fa-github mr-2"></i>View source on GitHub</a>`
        : '';

    projectModalContent.innerHTML = `
        <span class="inline-block px-3 py-1 bg-indigo-100 text-indigo-800 text-xs font-semibold rounded-full mb-2">${data.badge}</span>
        <h3 class="text-2xl font-bold text-slate-900">${data.title}</h3>
        ${count}
        <p class="text-slate-600 text-sm leading-relaxed mt-3">${data.description}</p>
        ${sections}

        <div class="pt-6">
            <h4 class="text-xs font-bold uppercase tracking-wider text-slate-500 mb-2">Tech Stack & Tools</h4>
            <div class="flex flex-wrap gap-2">
                ${data.tech.map(t => `<span class="px-3 py-1 bg-slate-100 text-slate-800 text-xs rounded-lg font-medium">${t}</span>`).join('')}
            </div>
        </div>

        <div class="flex flex-wrap gap-3 mt-6">${link}${github}</div>

        <div class="pt-6 mt-6 border-t border-slate-100 flex justify-end items-center">
            <button onclick="closeProjectModal()" class="px-5 py-2 bg-indigo-600 text-white font-medium rounded-xl hover:bg-indigo-700 transition-colors">Close</button>
        </div>
    `;

    projectModal.classList.remove('hidden');
    setTimeout(() => projectModal.classList.remove('opacity-0'), 10);
}

function closeProjectModal() {
    projectModal.classList.add('opacity-0');
    setTimeout(() => projectModal.classList.add('hidden'), 300);
}

/* Lightbox: full-size view with previous/next across ALL screens of the project */
const lightbox = document.getElementById('lightbox');

function showLightbox(i) {
    const n = currentShots.length;
    lightboxIndex = (i + n) % n;
    const shot = currentShots[lightboxIndex];
    const img = document.getElementById('lightbox-img');
    img.src = shot.src;
    img.alt = shot.caption;
    document.getElementById('lightbox-caption').textContent = `${lightboxIndex + 1} / ${n}  ·  ${shot.caption}`;
    document.querySelectorAll('.lightbox-nav').forEach(b => b.classList.toggle('hidden', n < 2));
}

function openLightbox(index) {
    showLightbox(index);
    lightbox.classList.remove('hidden');
    lightbox.classList.add('flex');
}

function stepLightbox(dir) { showLightbox(lightboxIndex + dir); }

function closeLightbox() {
    lightbox.classList.add('hidden');
    lightbox.classList.remove('flex');
}

document.addEventListener('keydown', (e) => {
    if (lightbox.classList.contains('hidden')) return;
    if (e.key === 'Escape') closeLightbox();
    if (e.key === 'ArrowRight') stepLightbox(1);
    if (e.key === 'ArrowLeft') stepLightbox(-1);
});

// Swipe left/right on touch screens
let touchStartX = 0;
lightbox.addEventListener('touchstart', (e) => { touchStartX = e.changedTouches[0].clientX; }, { passive: true });
lightbox.addEventListener('touchend', (e) => {
    const dx = e.changedTouches[0].clientX - touchStartX;
    if (Math.abs(dx) > 50) stepLightbox(dx < 0 ? 1 : -1);
}, { passive: true });

/* -------------------------------------------------------------
   MEDIA SHOWCASE PROJECTS (Melawan UFO & MedSafe)
   Put MedSafe files in "images/medsafe/":
   - images/medsafe/cover.png     (preview on project row & hover card)
   - images/medsafe/shot1.png ... (screenshots, add/remove entries below)
   - images/medsafe/demo.mp4      (optional demo video, under ~25 MB)
------------------------------------------------------------- */
const mediaProjects = {
    game: {
        title: 'Melawan UFO',
        description: 'A 2D shooter game written in Java with Swing and an MVVM architecture. The player pilots a ship, shoots incoming UFOs, and dodges obstacles.',
        tech: ['Java', 'Swing', 'MVVM'],
        github: 'https://github.com/FiTTrA990/GameUFO.git',
        video: 'images/game/gameplay.mp4',
        images: [
            { src: 'images/game/shot1.png', caption: 'Gameplay' },
            { src: 'images/game/shot2.png', caption: 'Game over screen' },
            { src: 'images/game/shot3.png', caption: 'Main menu' }
        ]
    },
    medsafe: {
        title: 'MedSafe',
        description: 'A security-focused medical record web application built with Flask and SQLite. Sensitive patient fields (NIK, complaints, and diagnoses) are encrypted with AES-256-GCM, passwords are hashed with bcrypt, and routes are protected by JWT authentication and strict role-based access control (Patient, Doctor, Admin).',
        tech: ['Python', 'Flask', 'SQLite', 'AES-256-GCM', 'bcrypt', 'JWT'],
        github: 'https://github.com/FiTTrA990/medsafe.git',
        video: 'images/medsafe/demo.mp4',
        images: [
            { src: 'images/medsafe/shot1.png', caption: 'Patient portal: diagnosis received & RBAC 403 check' },
            { src: 'images/medsafe/shot2.png', caption: 'Doctor dashboard (dr. Budi Santoso) & access control test' },
            { src: 'images/medsafe/shot3.png', caption: 'Encrypted complaint submitted by patient' },
            { src: 'images/medsafe/shot4.png', caption: 'Patient portal: Daftar Berobat form' },
            { src: 'images/medsafe/shot5.png', caption: 'Doctor isolation (dr. Rina Pratiwi): cannot view other doctors’ patients' },
            { src: 'images/medsafe/shot6.png', caption: 'Admin panel: user management & ciphertext-only database view' },
            { src: 'images/medsafe/shot7.png', caption: 'Patient registration screen' }
        ]
    }
};

const gameModal = document.getElementById('game-modal');
const gameModalContent = document.getElementById('game-modal-content');
let activeMediaKey = 'game';
let gameImageIndex = 0;

function handleMediaShotError(imgEl, srcPath) {
    imgEl.onerror = null;
    imgEl.style.display = 'none';
    const stage = imgEl.parentElement;
    if (stage.querySelector('.media-shot-placeholder')) return;
    const holder = document.createElement('div');
    holder.className = 'media-shot-placeholder text-center px-6 py-10 text-slate-400';
    holder.innerHTML = `
        <i class="fa-regular fa-image text-3xl text-slate-500 mb-3 block"></i>
        <p class="text-sm font-medium text-slate-300">Screenshot not added yet</p>
        <p class="text-xs text-slate-500 mt-1">Place file at <code>${srcPath}</code></p>`;
    stage.appendChild(holder);
}

function showGameImage(i) {
    const project = mediaProjects[activeMediaKey];
    if (!project || !project.images.length) return;
    const n = project.images.length;
    gameImageIndex = (i + n) % n;
    const shot = project.images[gameImageIndex];
    const img = document.getElementById('game-shot');
    const cap = document.getElementById('game-shot-caption');
    const oldPlaceholder = img.parentElement.querySelector('.media-shot-placeholder');
    if (oldPlaceholder) oldPlaceholder.remove();

    img.onerror = null;
    img.style.display = '';
    img.src = shot.src;
    img.alt = shot.caption;
    img.onerror = () => handleMediaShotError(img, shot.src);
    cap.textContent = shot.caption;
    document.querySelectorAll('#game-thumbs button').forEach((btn, idx) => {
        btn.classList.toggle('ring-2', idx === gameImageIndex);
    });
}

function nextGameImage() { showGameImage(gameImageIndex + 1); }
function prevGameImage() { showGameImage(gameImageIndex - 1); }

function openMediaModal(key = 'game') {
    const g = mediaProjects[key];
    if (!g) return;
    activeMediaKey = key;
    document.getElementById('game-modal-title').textContent = g.title;

    const video = g.video
        ? `<video controls preload="metadata" class="w-full bg-black" style="max-height: 55vh;" src="${g.video}" onerror="this.remove()"></video>`
        : '';

    const gallery = g.images.length ? `
        <div class="p-4 sm:p-6">
            <div class="relative bg-slate-900 flex items-center justify-center" style="min-height: 240px;">
                <img id="game-shot" src="" alt="" class="w-full object-contain" style="max-height: 50vh;">
                ${g.images.length > 1 ? `
                <button onclick="prevGameImage()" class="absolute left-2 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-black/60 hover:bg-black text-white" aria-label="Previous image"><i class="fa-solid fa-chevron-left"></i></button>
                <button onclick="nextGameImage()" class="absolute right-2 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-black/60 hover:bg-black text-white" aria-label="Next image"><i class="fa-solid fa-chevron-right"></i></button>` : ''}
            </div>
            <p id="game-shot-caption" class="text-sm text-slate-500 mt-2"></p>
            <div id="game-thumbs" class="flex gap-2 mt-3 overflow-x-auto pb-1">
                ${g.images.map((shot, i) => `<button onclick="showGameImage(${i})" class="flex-shrink-0 w-24 h-16 bg-slate-200 overflow-hidden ring-[var(--red)]" aria-label="${shot.caption}"><img src="${shot.src}" alt="" class="w-full h-full object-cover" onerror="this.style.display='none'"></button>`).join('')}
            </div>
        </div>` : '';

    gameModalContent.innerHTML = `
        ${video}
        ${gallery}
        <div class="px-4 sm:px-6 pb-6">
            <p class="text-slate-700 leading-relaxed">${g.description}</p>
            <div class="flex flex-wrap gap-2 mt-4">
                ${g.tech.map(t => `<span class="px-3 py-1 bg-slate-100 text-sm font-medium">${t}</span>`).join('')}
            </div>
            ${g.github ? `
            <a href="${g.github}" target="_blank" rel="noopener" class="btn btn-solid mt-6">
                <i class="fa-brands fa-github mr-2"></i>View source on GitHub
            </a>` : ''}
        </div>`;

    if (g.images.length) showGameImage(0);
    gameModal.classList.remove('hidden');
    setTimeout(() => gameModal.classList.remove('opacity-0'), 10);
}

function openGameModal() {
    openMediaModal('game');
}

function closeGameModal() {
    const v = gameModalContent.querySelector('video');
    if (v) v.pause();
    gameModal.classList.add('opacity-0');
    setTimeout(() => gameModal.classList.add('hidden'), 300);
}

/* -------------------------------------------------------------
   PHOTOGRAPHY GALLERY LOGIC
   HOW TO ADD YOUR OWN PHOTOS:
   1. Put your photo files in "images/photography/".
   2. Edit the "photoGallery" array below: "src", "title", "tag", "caption".
   3. Add or remove objects for more or fewer photos.
------------------------------------------------------------- */
const waterlilyCaption = 'Water lilies (genus Nymphaea) are freshwater aquatic plants known for their floating leaves and striking, fragrant blossoms. They grow in still or slow-moving shallow waters, such as ponds, lakes, and marshes.';

const photoGallery = [
    { src: 'images/photography/waterlily.jpg', title: 'Water Lily', tag: 'Botanical · Lightroom', caption: waterlilyCaption }
    // Add more photos here after placing the files in images/photography/:
    // { src: 'images/photography/street.jpg', title: 'Street Life', tag: 'Street', caption: 'Your story here.' }
];

let currentPhotoIndex = 0;

const photographyModal = document.getElementById('photography-modal');
const photoGalleryView = document.getElementById('photo-gallery-view');
const photoDetailView = document.getElementById('photo-detail-view');
const photoGalleryGrid = document.getElementById('photo-gallery-grid');
const photoFilmstrip = document.getElementById('photo-filmstrip');
const photoHeaderBack = document.getElementById('photo-header-back');
const photoModalSubtitle = document.getElementById('photo-modal-subtitle');

function formatFrameNumber(index) {
    return String(index + 1).padStart(2, '0');
}

// Styled darkroom placeholder when a photo file has not been added yet.
function handlePhotoLoadError(imgEl, label = 'Frame pending') {
    imgEl.onerror = null;
    imgEl.style.display = 'none';
    const wrapper = imgEl.parentElement;
    if (wrapper.querySelector('.photo-placeholder')) return;
    const holder = document.createElement('div');
    holder.className = 'photo-placeholder absolute inset-0 flex flex-col items-center justify-center gap-2 bg-[#11192a] text-slate-400 p-4 text-center';
    holder.innerHTML = `
        <div class="w-10 h-10 rounded-full border border-dashed border-white/20 flex items-center justify-center">
            <i class="fa-solid fa-camera text-slate-500 text-sm"></i>
        </div>
        <span class="text-[11px] uppercase tracking-widest text-slate-500">${label}</span>`;
    wrapper.prepend(holder);
}

function renderPhotoGallery() {
    const count = photoGallery.length;
    document.getElementById('photo-count-badge').textContent = `${count} ${count === 1 ? 'Frame' : 'Frames'}`;
    photoGalleryGrid.className = count === 1
        ? 'grid grid-cols-1 max-w-2xl mx-auto gap-4'
        : 'grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4';

    photoGalleryGrid.innerHTML = photoGallery.map((photo, index) => {
        const featuredClass = index === 0 && count > 2 ? 'is-featured' : '';
        const frameNo = formatFrameNumber(index);
        return `
        <button type="button" class="photo-card group ${featuredClass}" onclick="showPhotoDetail(${index})">
            <img src="${photo.src}" alt="${photo.title}" loading="lazy" decoding="async" class="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" onerror="handlePhotoLoadError(this, 'Frame ${frameNo} · Pending')">
            <div class="photo-card-scrim"></div>
            <div class="absolute top-3 left-3 right-3 flex items-center justify-between gap-2">
                <span class="text-[11px] font-semibold tracking-widest px-2 py-0.5 rounded bg-black/50 backdrop-blur-sm border border-white/10 text-slate-200">${frameNo}</span>
                ${photo.tag ? `<span class="text-[11px] px-2 py-0.5 rounded bg-black/45 backdrop-blur-sm text-slate-300">${photo.tag}</span>` : ''}
            </div>
            <div class="absolute inset-x-0 bottom-0 p-4 flex items-end justify-between gap-3">
                <div>
                    <h4 class="display font-bold text-white ${featuredClass || count === 1 ? 'text-xl sm:text-2xl' : 'text-base'}">${photo.title}</h4>
                    <p class="text-xs text-slate-300 mt-0.5 opacity-80 group-hover:opacity-100 transition-opacity">Read story <i class="fa-solid fa-arrow-right ml-1 text-[10px]"></i></p>
                </div>
            </div>
        </button>`;
    }).join('');
}

function renderPhotoFilmstrip() {
    const showStrip = photoGallery.length > 1;
    photoFilmstrip.classList.toggle('hidden', !showStrip);
    if (!showStrip) {
        photoFilmstrip.innerHTML = '';
        return;
    }
    photoFilmstrip.innerHTML = photoGallery.map((photo, index) => `
        <button type="button" class="photo-thumb-btn relative flex items-center justify-center ${index === currentPhotoIndex ? 'is-active' : ''}" onclick="showPhotoDetail(${index})" aria-label="View ${photo.title}">
            <span class="text-[10px] font-semibold tracking-widest text-slate-400">${formatFrameNumber(index)}</span>
            <img src="${photo.src}" alt="${photo.title}" class="absolute inset-0 w-full h-full object-cover" onerror="this.remove()">
        </button>
    `).join('');
}

function renderPhotoMarquee() {
    const marqueeTrack = document.getElementById('photo-marquee-track');
    if (!marqueeTrack || !photoGallery.length) return;

    // Ensure the single track half has enough cards to fill wide viewports cleanly
    const minCardsPerHalf = 6;
    const baseSlides = [];
    while (baseSlides.length < minCardsPerHalf) {
        photoGallery.forEach((photo, idx) => {
            baseSlides.push({ photo, index: idx });
        });
    }

    const renderGroup = (isDuplicate) => baseSlides.map(({ photo, index }, slideIdx) => {
        const frameNo = formatFrameNumber(index);
        const offsetClass = slideIdx % 2 === 1 ? 'is-offset' : '';
        return `
        <button type="button" class="marquee-slide ${offsetClass}" onclick="openPhotographyModal(${index})" ${isDuplicate ? 'aria-hidden="true" tabindex="-1"' : ''}>
            <img src="${photo.src}" alt="${photo.title}" loading="lazy" decoding="async">
            <div class="marquee-slide-overlay">
                <div class="flex items-center justify-between gap-2">
                    <span class="mono text-[11px] tracking-widest px-2 py-0.5 rounded bg-black/50 text-slate-200 border border-white/10">${frameNo}</span>
                    ${photo.tag ? `<span class="text-[11px] px-2 py-0.5 rounded bg-black/45 text-slate-300">${photo.tag}</span>` : ''}
                </div>
                <div>
                    <h3 class="display text-xl font-bold text-white">${photo.title}</h3>
                    <p class="mono text-[11px] uppercase tracking-wider text-slate-300 mt-1">View frame &rarr;</p>
                </div>
            </div>
        </button>`;
    }).join('');

    // Duplicate once so translateX(-50%) loops seamlessly
    marqueeTrack.innerHTML = renderGroup(false) + renderGroup(true);
}

renderPhotoMarquee();

function openPhotographyModal(startIndex = null) {
    renderPhotoGallery();
    if (typeof startIndex === 'number' && startIndex >= 0 && startIndex < photoGallery.length) {
        showPhotoDetail(startIndex);
    } else {
        backToGallery();
    }
    photographyModal.classList.remove('hidden');
    document.body.style.overflow = 'hidden';
    setTimeout(() => photographyModal.classList.remove('opacity-0'), 10);
}

function closePhotographyModal() {
    photographyModal.classList.add('opacity-0');
    document.body.style.overflow = '';
    setTimeout(() => photographyModal.classList.add('hidden'), 300);
}

function showPhotoDetail(index) {
    currentPhotoIndex = index;
    updatePhotoDetail();
    photoGalleryView.classList.add('hidden');
    photoDetailView.classList.remove('hidden');
    photoDetailView.classList.add('flex');
    photoHeaderBack.classList.remove('hidden');
}

function updatePhotoDetail() {
    const photo = photoGallery[currentPhotoIndex];
    const stage = document.getElementById('photo-stage');
    const oldPlaceholder = stage.querySelector('.photo-placeholder');
    if (oldPlaceholder) oldPlaceholder.remove();

    const imgEl = document.getElementById('photo-detail-img');
    const ambientEl = document.getElementById('photo-stage-ambient');
    const zoomHint = document.getElementById('photo-zoom-hint');

    imgEl.onerror = null;
    imgEl.style.display = '';
    imgEl.classList.remove('is-zoomed', 'is-entering');
    imgEl.style.transformOrigin = '50% 50%';
    void imgEl.offsetWidth; // restart shutter reveal animation
    imgEl.classList.add('is-entering');
    imgEl.src = photo.src;
    imgEl.alt = photo.title;

    if (ambientEl) {
        ambientEl.style.opacity = '0.28';
        ambientEl.src = photo.src;
    }
    if (zoomHint) {
        zoomHint.textContent = 'Click photo to zoom';
        zoomHint.style.opacity = '1';
    }
    imgEl.onerror = () => {
        if (ambientEl) ambientEl.style.opacity = '0';
        if (zoomHint) zoomHint.style.opacity = '0';
        handlePhotoLoadError(imgEl, 'Photo not added yet');
    };

    const frameText = `Frame ${formatFrameNumber(currentPhotoIndex)} / ${formatFrameNumber(photoGallery.length - 1)}`;
    document.getElementById('photo-detail-index').textContent = frameText;
    photoModalSubtitle.textContent = `${frameText} · ${photo.title}`;

    const tagEl = document.getElementById('photo-detail-tag');
    tagEl.textContent = photo.tag || '';
    tagEl.classList.toggle('hidden', !photo.tag);

    document.getElementById('photo-detail-title').textContent = photo.title;
    document.getElementById('photo-detail-caption').textContent = photo.caption;

    const hasMultiple = photoGallery.length > 1;
    stage.querySelectorAll('.photo-nav-btn').forEach(btn => btn.classList.toggle('hidden', !hasMultiple));
    document.querySelectorAll('#photo-detail-view button[aria-label="Previous"], #photo-detail-view button[aria-label="Next"]').forEach(btn => {
        btn.classList.toggle('hidden', !hasMultiple);
    });
    renderPhotoFilmstrip();
}

function nextPhoto() {
    currentPhotoIndex = (currentPhotoIndex + 1) % photoGallery.length;
    updatePhotoDetail();
}

function prevPhoto() {
    currentPhotoIndex = (currentPhotoIndex - 1 + photoGallery.length) % photoGallery.length;
    updatePhotoDetail();
}

function backToGallery() {
    photoDetailView.classList.add('hidden');
    photoDetailView.classList.remove('flex');
    photoGalleryView.classList.remove('hidden');
    photoHeaderBack.classList.add('hidden');
    photoModalSubtitle.textContent = 'Selected frames & stories';
}

document.addEventListener('keydown', (e) => {
    if (photographyModal.classList.contains('hidden')) return;
    if (e.key === 'Escape') closePhotographyModal();
    if (!photoDetailView.classList.contains('hidden')) {
        if (e.key === 'ArrowRight') nextPhoto();
        if (e.key === 'ArrowLeft') prevPhoto();
    }
});

let photoTouchStartX = 0;
const photoStage = document.getElementById('photo-stage');
const photoDetailImg = document.getElementById('photo-detail-img');
const photoZoomHint = document.getElementById('photo-zoom-hint');

function togglePhotoZoom(e) {
    if (!photoDetailImg || photoDetailImg.style.display === 'none') return;
    const isZoomed = photoDetailImg.classList.toggle('is-zoomed');
    if (isZoomed && e) {
        const rect = photoDetailImg.getBoundingClientRect();
        const x = ((e.clientX - rect.left) / rect.width) * 100;
        const y = ((e.clientY - rect.top) / rect.height) * 100;
        photoDetailImg.style.transformOrigin = `${Math.min(100, Math.max(0, x))}% ${Math.min(100, Math.max(0, y))}%`;
    } else {
        photoDetailImg.style.transformOrigin = '50% 50%';
    }
    if (photoZoomHint) {
        photoZoomHint.textContent = isZoomed ? 'Click to reset zoom' : 'Click photo to zoom';
    }
}

photoStage.addEventListener('mousemove', (e) => {
    if (!photoDetailImg.classList.contains('is-zoomed')) return;
    const rect = photoStage.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * 100;
    const y = ((e.clientY - rect.top) / rect.height) * 100;
    photoDetailImg.style.transformOrigin = `${Math.min(100, Math.max(0, x))}% ${Math.min(100, Math.max(0, y))}%`;
});

photoGalleryGrid.addEventListener('mousemove', (e) => {
    const card = e.target.closest('.photo-card');
    if (!card) return;
    const rect = card.getBoundingClientRect();
    card.style.setProperty('--px', `${e.clientX - rect.left}px`);
    card.style.setProperty('--py', `${e.clientY - rect.top}px`);
});

photoStage.addEventListener('touchstart', (e) => { photoTouchStartX = e.changedTouches[0].clientX; }, { passive: true });
photoStage.addEventListener('touchend', (e) => {
    const dx = e.changedTouches[0].clientX - photoTouchStartX;
    if (Math.abs(dx) > 50) dx < 0 ? nextPhoto() : prevPhoto();
}, { passive: true });

/* -------------------------------------------------------------
   VISUAL EFFECTS: Scroll progress, active nav, reveals & parallax
------------------------------------------------------------- */
const scrollProgress = document.getElementById('scroll-progress');
const siteHeader = document.getElementById('site-header');
const backToTopBtn = document.getElementById('back-to-top');
const navLinks = Array.from(document.querySelectorAll('.nav-link'));
const trackedSections = Array.from(document.querySelectorAll('main section[id]'));

function updateScrollEffects() {
    const scrollTop = window.scrollY || document.documentElement.scrollTop;
    const docHeight = document.documentElement.scrollHeight - window.innerHeight;
    const ratio = docHeight > 0 ? Math.min(1, Math.max(0, scrollTop / docHeight)) : 0;

    if (scrollProgress) scrollProgress.style.transform = `scaleX(${ratio})`;
    if (siteHeader) siteHeader.classList.toggle('is-scrolled', scrollTop > 16);
    if (backToTopBtn) backToTopBtn.classList.toggle('is-visible', scrollTop > 420);

    let currentId = '';
    const offset = 140;
    trackedSections.forEach(sec => {
        if (scrollTop + offset >= sec.offsetTop) currentId = sec.id;
    });
    navLinks.forEach(link => {
        const isMatch = link.getAttribute('href') === `#${currentId}`;
        link.classList.toggle('is-active', isMatch);
    });
}

window.addEventListener('scroll', updateScrollEffects, { passive: true });
updateScrollEffects();

// Staggered Hero entrance
document.querySelectorAll('#home .md\\:col-span-7 > *, #home .arch-wrap').forEach((el, idx) => {
    el.classList.add('hero-stagger');
    el.style.animationDelay = `${idx * 90}ms`;
});

// Interactive 3D tilt, glare & red arch parallax on Hero portrait (desktop pointers only)
const archWrap = document.querySelector('.arch-wrap');
if (archWrap && window.matchMedia('(pointer: fine)').matches) {
    const heroSection = document.getElementById('home');
    heroSection.addEventListener('mousemove', (e) => {
        const rect = heroSection.getBoundingClientRect();
        const nx = (e.clientX - rect.left) / rect.width - 0.5;
        const ny = (e.clientY - rect.top) / rect.height - 0.5;
        archWrap.style.setProperty('--mx', `${(-nx * 18).toFixed(1)}px`);
        archWrap.style.setProperty('--my', `${(-ny * 16).toFixed(1)}px`);
    });

    archWrap.addEventListener('mousemove', (e) => {
        const rect = archWrap.getBoundingClientRect();
        const px = (e.clientX - rect.left) / rect.width;
        const py = (e.clientY - rect.top) / rect.height;
        archWrap.style.setProperty('--rx', `${((0.5 - py) * 9).toFixed(2)}deg`);
        archWrap.style.setProperty('--ry', `${((px - 0.5) * 11).toFixed(2)}deg`);
        archWrap.style.setProperty('--gx', `${(px * 100).toFixed(1)}%`);
        archWrap.style.setProperty('--gy', `${(py * 100).toFixed(1)}%`);
    });

    archWrap.addEventListener('mouseleave', () => {
        archWrap.style.setProperty('--rx', '0deg');
        archWrap.style.setProperty('--ry', '0deg');
        archWrap.style.setProperty('--gx', '50%');
        archWrap.style.setProperty('--gy', '35%');
    });

    heroSection.addEventListener('mouseleave', () => {
        archWrap.style.setProperty('--mx', '0px');
        archWrap.style.setProperty('--my', '0px');
    });
}

// Scroll reveal for cards, work rows, skills & sections
const revealTargets = document.querySelectorAll('#about h2, #about .space-y-5 > p, #about .facts > div, #projects h2, #projects .work-row, #photography-reel h2, #skills h2, #skills .skill-pillar, #contact .md\\:col-span-5, #contact-form');
revealTargets.forEach((el, idx) => {
    el.classList.add('reveal-on-scroll');
    if (el.closest('#about .facts') || el.classList.contains('work-row')) {
        el.style.transitionDelay = `${(idx % 4) * 65}ms`;
    }
});

if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver((entries, obs) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('is-visible');
                obs.unobserve(entry.target);
            }
        });
    }, { threshold: 0.12, rootMargin: '0px 0px -30px 0px' });

    revealTargets.forEach(el => observer.observe(el));
} else {
    revealTargets.forEach(el => el.classList.add('is-visible'));
}

// Allow Escape key to close Game & Project modals consistently
document.addEventListener('keydown', (e) => {
    if (e.key !== 'Escape') return;
    if (!lightbox.classList.contains('hidden')) return;
    if (!gameModal.classList.contains('hidden')) closeGameModal();
    if (!projectModal.classList.contains('hidden')) closeProjectModal();
});

/* -------------------------------------------------------------
   DENNIS SNELLENBERG EFFECTS:
   1. Recent Work floating cursor-tracking preview modal & View cursor
   2. Magnetic buttons & nav links
   3. Curved site/section transition curtain
------------------------------------------------------------- */
const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const finePointer = window.matchMedia('(pointer: fine)').matches;

// 1. Recent Work Floating Preview Modal + View Cursor
(function initRecentWorkPreview() {
    const workList = document.getElementById('recent-work-list');
    const previewModal = document.getElementById('work-preview-modal');
    const previewSlider = document.getElementById('work-preview-slider');
    const viewCursor = document.getElementById('work-cursor');
    if (!workList || !previewModal || !previewSlider || !viewCursor || !finePointer || reducedMotion) return;

    let active = false;
    let targetX = 0, targetY = 0;
    let modalX = 0, modalY = 0;
    let cursorX = 0, cursorY = 0;
    let rafId = null;

    function animate() {
        modalX += (targetX - modalX) * 0.14;
        modalY += (targetY - modalY) * 0.14;
        cursorX += (targetX - cursorX) * 0.24;
        cursorY += (targetY - cursorY) * 0.24;

        const scale = active ? 1 : 0;
        previewModal.style.transform = `translate3d(${modalX}px, ${modalY}px, 0) translate(-50%, -50%) scale(${scale})`;
        viewCursor.style.transform = `translate3d(${cursorX}px, ${cursorY}px, 0) translate(-50%, -50%) scale(${scale})`;

        if (active || Math.abs(targetX - modalX) > 0.3 || Math.abs(targetY - modalY) > 0.3) {
            rafId = requestAnimationFrame(animate);
        } else {
            rafId = null;
        }
    }

    function startLoop(e) {
        if (!active) {
            modalX = cursorX = targetX = e.clientX;
            modalY = cursorY = targetY = e.clientY;
        }
        active = true;
        previewModal.classList.add('is-active');
        viewCursor.classList.add('is-active');
        if (!rafId) rafId = requestAnimationFrame(animate);
    }

    workList.addEventListener('mousemove', (e) => {
        targetX = e.clientX;
        targetY = e.clientY;
        if (!active) startLoop(e);
    });

    workList.querySelectorAll('.work-row').forEach(row => {
        row.addEventListener('mouseenter', (e) => {
            const idx = Number(row.dataset.workIndex || 0);
            previewSlider.style.transform = `translateY(-${idx * 100}%)`;
            startLoop(e);
        });
    });

    workList.addEventListener('mouseleave', () => {
        active = false;
        previewModal.classList.remove('is-active');
        viewCursor.classList.remove('is-active');
        if (!rafId) rafId = requestAnimationFrame(animate);
    });

    workList.addEventListener('click', () => {
        active = false;
        previewModal.classList.remove('is-active');
        viewCursor.classList.remove('is-active');
    });
})();

// 2. Magnetic pull on buttons and nav items
if (finePointer && !reducedMotion) {
    document.querySelectorAll('.magnetic').forEach(el => {
        const inner = el.querySelector('span');
        const strength = el.classList.contains('nav-link') ? 0.28 : 0.36;

        el.addEventListener('mousemove', (e) => {
            const rect = el.getBoundingClientRect();
            const dx = e.clientX - (rect.left + rect.width / 2);
            const dy = e.clientY - (rect.top + rect.height / 2);
            el.style.transition = 'transform .12s ease-out';
            el.style.transform = `translate3d(${(dx * strength).toFixed(1)}px, ${(dy * strength).toFixed(1)}px, 0)`;
            if (inner) {
                inner.style.transition = 'transform .12s ease-out';
                inner.style.transform = `translate3d(${(dx * strength * 0.45).toFixed(1)}px, ${(dy * strength * 0.45).toFixed(1)}px, 0)`;
            }
        });

        el.addEventListener('mouseleave', () => {
            el.style.transition = '';
            el.style.transform = '';
            if (inner) {
                inner.style.transition = '';
                inner.style.transform = '';
            }
        });
    });
}

// 3. Curved Site / Section Transition (Dennis Snellenberg style)
const pageTransition = document.getElementById('page-transition');
const pageTransitionLabel = document.getElementById('page-transition-label');
let isTransitioning = false;

const sectionNames = {
    '#home': 'Home',
    '#about': 'About',
    '#projects': 'Recent Work',
    '#photography-reel': 'Photography',
    '#skills': 'Skills',
    '#contact': 'Contact'
};

function navigateToSection(hash, customLabel) {
    const target = document.querySelector(hash);
    if (!target) return;

    mobileMenu.classList.add('hidden');

    if (!pageTransition || reducedMotion || isTransitioning) {
        target.scrollIntoView({ behavior: reducedMotion ? 'auto' : 'smooth' });
        return;
    }

    isTransitioning = true;
    const label = customLabel || sectionNames[hash] || hash.replace('#', '');
    if (pageTransitionLabel) pageTransitionLabel.textContent = label;

    pageTransition.classList.remove('is-exiting');
    pageTransition.style.transition = 'none';
    pageTransition.style.transform = 'translateY(115%)';
    void pageTransition.offsetWidth;
    pageTransition.style.transition = '';
    pageTransition.classList.add('is-entering');

    setTimeout(() => {
        const htmlEl = document.documentElement;
        const prevBehavior = htmlEl.style.scrollBehavior;
        htmlEl.style.scrollBehavior = 'auto';
        const headerOffset = hash === '#home' ? 0 : 68;
        const y = hash === '#home' ? 0 : target.getBoundingClientRect().top + window.scrollY - headerOffset;
        window.scrollTo(0, y);
        htmlEl.style.scrollBehavior = prevBehavior;

        pageTransition.classList.remove('is-entering');
        pageTransition.classList.add('is-exiting');

        setTimeout(() => {
            pageTransition.classList.remove('is-exiting');
            isTransitioning = false;
        }, 620);
    }, 460);
}

document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    const hash = anchor.getAttribute('href');
    if (!hash || hash === '#') return;
    anchor.addEventListener('click', (e) => {
        if (!document.querySelector(hash)) return;
        e.preventDefault();
        navigateToSection(hash);
    });
});