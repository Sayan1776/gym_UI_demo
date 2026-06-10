/* ═══════════════════════════════════════════════════
   FORGE FITNESS — Interactive Logic (v2 — SNAPPY)
   ═══════════════════════════════════════════════════ */

document.addEventListener('DOMContentLoaded', () => {
    initNavbar();
    initMobileMenu();
    initScrollReveal();
    initStatCounters();
    initTransformSlider();
    initTestimonialCarousel();
    initParallax();
    initMagneticButtons();
    initTiltCards();
});

/* ─── NAVBAR: Sticky + Blur on Scroll ─── */
function initNavbar() {
    const navbar = document.getElementById('navbar');
    let lastScroll = 0;
    let ticking = false;

    window.addEventListener('scroll', () => {
        if (!ticking) {
            window.requestAnimationFrame(() => {
                const scrollY = window.scrollY;
                if (scrollY > 60) {
                    navbar.classList.add('scrolled');
                } else {
                    navbar.classList.remove('scrolled');
                }
                // Hide navbar on fast scroll down, show on scroll up
                if (scrollY > lastScroll && scrollY > 400) {
                    navbar.style.transform = 'translateY(-100%)';
                } else {
                    navbar.style.transform = 'translateY(0)';
                }
                lastScroll = scrollY;
                ticking = false;
            });
            ticking = true;
        }
    });
}

/* ─── MOBILE MENU with staggered links ─── */
function initMobileMenu() {
    const hamburger = document.getElementById('hamburger');
    const mobileMenu = document.getElementById('mobileMenu');
    const mobileLinks = mobileMenu.querySelectorAll('a');

    hamburger.addEventListener('click', () => {
        const isActive = hamburger.classList.toggle('active');
        mobileMenu.classList.toggle('active');
        document.body.style.overflow = isActive ? 'hidden' : '';

        // Stagger link animations
        if (isActive) {
            mobileLinks.forEach((link, i) => {
                link.style.transitionDelay = `${0.05 + i * 0.06}s`;
                link.style.opacity = '1';
                link.style.transform = 'translateY(0)';
            });
        } else {
            mobileLinks.forEach(link => {
                link.style.transitionDelay = '0s';
                link.style.opacity = '0';
                link.style.transform = 'translateY(20px)';
            });
        }
    });

    mobileLinks.forEach(link => {
        link.addEventListener('click', () => {
            hamburger.classList.remove('active');
            mobileMenu.classList.remove('active');
            document.body.style.overflow = '';
        });
    });
}

/* ─── SCROLL REVEAL: Fast, staggered, with scale ─── */
function initScrollReveal() {
    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (!entry.isIntersecting) return;

            const el = entry.target;

            // For grid children, stagger by sibling index
            const parent = el.parentElement;
            const siblings = Array.from(parent.children).filter(
                c => c.classList.contains('reveal') ||
                     c.classList.contains('reveal-left') ||
                     c.classList.contains('reveal-right')
            );
            const index = siblings.indexOf(el);
            const delay = index >= 0 ? index * 80 : 0; // 80ms stagger

            setTimeout(() => {
                el.classList.add('visible');
            }, delay);

            observer.unobserve(el);
        });
    }, {
        threshold: 0.08,
        rootMargin: '0px 0px -60px 0px'
    });

    document.querySelectorAll('.reveal, .reveal-left, .reveal-right').forEach(el => {
        observer.observe(el);
    });
}

/* ─── STAT COUNTERS: Faster, with overshoot ─── */
function initStatCounters() {
    const statNumbers = document.querySelectorAll('.stat-number[data-target]');
    let counted = false;

    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting && !counted) {
                counted = true;
                statNumbers.forEach((num, i) => {
                    // Stagger each counter by 150ms
                    setTimeout(() => animateCounter(num), i * 150);
                });
                observer.disconnect();
            }
        });
    }, { threshold: 0.3 });

    const statsSection = document.getElementById('stats');
    if (statsSection) observer.observe(statsSection);
}

function animateCounter(element) {
    const target = parseInt(element.getAttribute('data-target'));
    const duration = 1400; // Faster!
    const startTime = performance.now();

    // Overshoot easing — goes slightly past target then settles
    function easeOutBack(t) {
        const c1 = 1.70158;
        const c3 = c1 + 1;
        return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2);
    }

    function update(currentTime) {
        const elapsed = currentTime - startTime;
        const progress = Math.min(elapsed / duration, 1);
        const easedProgress = Math.min(easeOutBack(progress), 1.0);
        const current = Math.floor(easedProgress * target);
        element.textContent = current.toLocaleString();

        // Add a scale punch at the end
        if (progress >= 0.85 && !element.dataset.punched) {
            element.dataset.punched = 'true';
            element.style.transform = 'scale(1.08)';
            setTimeout(() => { element.style.transform = 'scale(1)'; }, 150);
        }

        if (progress < 1) {
            requestAnimationFrame(update);
        } else {
            element.textContent = target.toLocaleString();
        }
    }

    requestAnimationFrame(update);
}

/* ─── TRANSFORMATION SLIDER ─── */
function initTransformSlider() {
    const slider = document.getElementById('transformSlider');
    const before = document.getElementById('transformBefore');
    const handle = document.getElementById('transformHandle');

    if (!slider || !before || !handle) return;

    let isDragging = false;

    function getPositionX(e) {
        return e.touches ? e.touches[0].clientX : e.clientX;
    }

    function updateSlider(clientX) {
        const rect = slider.getBoundingClientRect();
        let x = clientX - rect.left;
        x = Math.max(0, Math.min(x, rect.width));
        const percent = (x / rect.width) * 100;

        before.style.width = `${percent}%`;
        handle.style.left = `${percent}%`;
    }

    slider.addEventListener('mousedown', (e) => {
        isDragging = true;
        updateSlider(getPositionX(e));
        e.preventDefault();
    });

    slider.addEventListener('touchstart', (e) => {
        isDragging = true;
        updateSlider(getPositionX(e));
    }, { passive: true });

    window.addEventListener('mousemove', (e) => {
        if (isDragging) {
            updateSlider(getPositionX(e));
            e.preventDefault();
        }
    });

    window.addEventListener('touchmove', (e) => {
        if (isDragging) {
            updateSlider(getPositionX(e));
        }
    }, { passive: true });

    window.addEventListener('mouseup', () => { isDragging = false; });
    window.addEventListener('touchend', () => { isDragging = false; });
}

/* ─── TESTIMONIAL CAROUSEL ─── */
function initTestimonialCarousel() {
    const cards = document.querySelectorAll('.testimonial-card');
    const dots = document.querySelectorAll('.carousel-dot');
    const prevBtn = document.querySelector('.prev-btn');
    const nextBtn = document.querySelector('.next-btn');
    
    if (!cards.length) return;

    let currentIndex = 1; // Center card (0, 1, 2)

    function updateCarousel() {
        cards.forEach((card, i) => {
            // Calculate relative position (-1, 0, 1)
            let pos = i - currentIndex;
            if (pos < -1) pos += 3;
            if (pos > 1) pos -= 3;
            card.setAttribute('data-pos', pos);
        });

        if (dots.length) {
            dots.forEach((dot, i) => {
                dot.classList.toggle('active', i === currentIndex);
            });
        }
    }

    function nextSlide() {
        currentIndex = (currentIndex + 1) % 3;
        updateCarousel();
    }

    function prevSlide() {
        currentIndex = (currentIndex - 1 + 3) % 3;
        updateCarousel();
    }

    if (nextBtn) nextBtn.addEventListener('click', nextSlide);
    if (prevBtn) prevBtn.addEventListener('click', prevSlide);

    if (dots.length) {
        dots.forEach((dot, i) => {
            dot.addEventListener('click', () => {
                currentIndex = i;
                updateCarousel();
            });
        });
    }

    let autoplayInterval = setInterval(nextSlide, 5000);
    
    const carousel = document.getElementById('testimonialsCarousel');
    if (carousel) {
        carousel.addEventListener('mouseenter', () => clearInterval(autoplayInterval));
        carousel.addEventListener('mouseleave', () => {
            clearInterval(autoplayInterval);
            autoplayInterval = setInterval(nextSlide, 5000);
        });
    }

    updateCarousel();
}

/* ─── PARALLAX: Subtle depth on scroll ─── */
function initParallax() {
    const hero = document.querySelector('.hero-bg-img');
    const heroContent = document.querySelector('.hero-content');
    const statNumbers = document.querySelectorAll('.stat-item');
    let ticking = false;

    window.addEventListener('scroll', () => {
        if (!ticking) {
            window.requestAnimationFrame(() => {
                const scrollY = window.scrollY;
                const vh = window.innerHeight;

                // Hero parallax — image moves slower than scroll
                if (hero && scrollY < vh * 1.5) {
                    hero.style.transform = `translateY(${scrollY * 0.35}px) scale(1.1)`;
                }

                // Hero content moves faster — creates depth
                if (heroContent && scrollY < vh) {
                    heroContent.style.transform = `translateY(${scrollY * 0.15}px)`;
                    heroContent.style.opacity = `${1 - scrollY / (vh * 0.8)}`;
                }

                ticking = false;
            });
            ticking = true;
        }
    });
}

/* ─── MAGNETIC BUTTONS: Slight follow on hover ─── */
function initMagneticButtons() {
    const buttons = document.querySelectorAll('.btn-primary, .btn-glow, .nav-cta');

    buttons.forEach(btn => {
        btn.addEventListener('mousemove', (e) => {
            const rect = btn.getBoundingClientRect();
            const x = e.clientX - rect.left - rect.width / 2;
            const y = e.clientY - rect.top - rect.height / 2;
            btn.style.transform = `translate(${x * 0.15}px, ${y * 0.15}px)`;
        });

        btn.addEventListener('mouseleave', () => {
            btn.style.transform = '';
            btn.style.transition = 'transform 0.3s cubic-bezier(0.25, 0.46, 0.45, 0.94)';
            setTimeout(() => { btn.style.transition = ''; }, 300);
        });
    });
}

/* ─── TILT CARDS: 3D perspective tilt on hover ─── */
function initTiltCards() {
    const cards = document.querySelectorAll('.program-card, .pricing-card, .trainer-card');

    cards.forEach(card => {
        card.addEventListener('mousemove', (e) => {
            const rect = card.getBoundingClientRect();
            const x = (e.clientX - rect.left) / rect.width - 0.5;
            const y = (e.clientY - rect.top) / rect.height - 0.5;

            card.style.transform = `
                perspective(800px)
                rotateY(${x * 6}deg)
                rotateX(${-y * 6}deg)
                translateY(-6px)
                scale(1.01)
            `;
        });

        card.addEventListener('mouseleave', () => {
            card.style.transform = '';
            card.style.transition = 'transform 0.5s cubic-bezier(0.25, 0.46, 0.45, 0.94)';
            setTimeout(() => { card.style.transition = ''; }, 500);
        });

        card.addEventListener('mouseenter', () => {
            card.style.transition = 'none';
        });
    });
}
