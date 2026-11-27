document.addEventListener('DOMContentLoaded', () => {
    const header = document.querySelector('.header');
    const progressBar = document.querySelector('.scroll-progress-bar');
    const navLinks = document.querySelectorAll('.nav-links a[href^="#"]');
    const mobileLinks = document.querySelectorAll('.mobile-nav-links a[href^="#"]');
    const menuToggle = document.querySelector('.menu-toggle');
    const mobileDrawer = document.querySelector('.mobile-drawer');
    const sections = document.querySelectorAll('section[id], footer[id]');
    const revealItems = document.querySelectorAll('.reveal-item');
    const spotlightCards = document.querySelectorAll('.spotlight-card');

    // 1. Header scroll, barra de progreso dorada y enlace activo
    const handleScroll = () => {
        const scrollTop = window.scrollY;
        const docHeight = document.documentElement.scrollHeight - window.innerHeight;

        if (header) {
            header.classList.toggle('scrolled', scrollTop > 40);
        }

        if (progressBar && docHeight > 0) {
            const percent = Math.min(100, Math.max(0, (scrollTop / docHeight) * 100));
            progressBar.style.width = `${percent}%`;
        }

        const scrollPosition = scrollTop + 140;
        sections.forEach((section) => {
            const top = section.offsetTop;
            const height = section.offsetHeight;
            const id = section.getAttribute('id');

            if (scrollPosition >= top && scrollPosition < top + height) {
                navLinks.forEach((link) => {
                    link.classList.toggle('active', link.getAttribute('href') === `#${id}`);
                });
            }
        });
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    handleScroll();

    // 2. Menú móvil desplegable
    const closeMobileMenu = () => {
        if (mobileDrawer && menuToggle) {
            mobileDrawer.classList.remove('is-open');
            mobileDrawer.setAttribute('aria-hidden', 'true');
            menuToggle.setAttribute('aria-expanded', 'false');
            const icon = menuToggle.querySelector('i');
            if (icon) {
                icon.classList.remove('fa-xmark');
                icon.classList.add('fa-bars');
            }
        }
    };

    if (menuToggle && mobileDrawer) {
        menuToggle.addEventListener('click', () => {
            const willOpen = !mobileDrawer.classList.contains('is-open');
            mobileDrawer.classList.toggle('is-open', willOpen);
            mobileDrawer.setAttribute('aria-hidden', String(!willOpen));
            menuToggle.setAttribute('aria-expanded', String(willOpen));
            const icon = menuToggle.querySelector('i');
            if (icon) {
                icon.classList.toggle('fa-bars', !willOpen);
                icon.classList.toggle('fa-xmark', willOpen);
            }
        });

        mobileLinks.forEach((link) => {
            link.addEventListener('click', closeMobileMenu);
        });
    }

    // 3. Aparición escalonada al entrar en pantalla
    if ('IntersectionObserver' in window && revealItems.length > 0) {
        const observer = new IntersectionObserver(
            (entries, obs) => {
                entries.forEach((entry) => {
                    if (entry.isIntersecting) {
                        entry.target.classList.add('is-visible');
                        obs.unobserve(entry.target);
                    }
                });
            },
            { threshold: 0.12, rootMargin: '0px 0px -30px 0px' }
        );

        revealItems.forEach((item, index) => {
            item.style.transitionDelay = `${(index % 3) * 85}ms`;
            observer.observe(item);
        });
    } else {
        revealItems.forEach((item) => item.classList.add('is-visible'));
    }

    // 4. Resplandor dorado sutil al mover el puntero (solo dispositivos con hover)
    if (window.matchMedia('(hover: hover)').matches && spotlightCards.length > 0) {
        spotlightCards.forEach((card) => {
            card.addEventListener('mousemove', (e) => {
                const rect = card.getBoundingClientRect();
                const x = e.clientX - rect.left;
                const y = e.clientY - rect.top;
                card.style.setProperty('--mx', `${x}px`);
                card.style.setProperty('--my', `${y}px`);
            });
        });
    }

    // 5. Control de modales (Garantía y Zoom de Reseñas) + navegación con flechas
    const modals = document.querySelectorAll('.modal-overlay, .image-modal');
    const imageModalIds = ['zoom-c1-1', 'zoom-c1-2', 'zoom-c2-1'];
    const modalTriggers = document.querySelectorAll('a[href^="#zoom-"], a[href="#modal-garantia"]');
    let activeImageIndex = -1;

    const closeAllModals = () => {
        activeImageIndex = -1;
        modals.forEach((modal) => modal.classList.remove('is-open'));
        if (window.location.hash.startsWith('#zoom-') || window.location.hash === '#modal-garantia') {
            history.replaceState(null, '', window.location.pathname + window.location.search);
        }
    };

    const openImageModalByIndex = (index) => {
        const safeIndex = (index + imageModalIds.length) % imageModalIds.length;
        const targetId = imageModalIds[safeIndex];
        const targetModal = document.getElementById(targetId);
        if (targetModal) {
            modals.forEach((modal) => modal.classList.remove('is-open'));
            targetModal.classList.add('is-open');
            activeImageIndex = safeIndex;
        }
    };

    modalTriggers.forEach((trigger) => {
        trigger.addEventListener('click', (e) => {
            const targetId = trigger.getAttribute('href').replace('#', '');
            const targetModal = document.getElementById(targetId);
            if (targetModal) {
                e.preventDefault();
                closeMobileMenu();
                modals.forEach((modal) => modal.classList.remove('is-open'));
                targetModal.classList.add('is-open');

                const imgIdx = imageModalIds.indexOf(targetId);
                activeImageIndex = imgIdx !== -1 ? imgIdx : -1;
            }
        });
    });

    modals.forEach((modal) => {
        const closeBtn = modal.querySelector('.modal-close, .image-modal-close');
        const confirmBtn = modal.querySelector('.modal-footer .btn');

        if (closeBtn) {
            closeBtn.addEventListener('click', (e) => {
                e.preventDefault();
                closeAllModals();
            });
        }

        if (confirmBtn) {
            confirmBtn.addEventListener('click', (e) => {
                e.preventDefault();
                closeAllModals();
            });
        }

        modal.addEventListener('click', (e) => {
            if (e.target === modal) {
                closeAllModals();
            }
        });
    });

    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape') {
            closeAllModals();
            closeMobileMenu();
        } else if (activeImageIndex !== -1) {
            if (e.key === 'ArrowRight') {
                e.preventDefault();
                openImageModalByIndex(activeImageIndex + 1);
            } else if (e.key === 'ArrowLeft') {
                e.preventDefault();
                openImageModalByIndex(activeImageIndex - 1);
            }
        }
    });

    // 6. Año dinámico en el footer
    const yearEl = document.getElementById('current-year');
    if (yearEl) {
        const currentYear = new Date().getFullYear();
        if (currentYear > 2026) {
            yearEl.textContent = `2026–${currentYear}`;
        }
    }
});