document.addEventListener('DOMContentLoaded', () => {

    /* ==========================================================================
       1. CUSTOM CURSOR
       ========================================================================== */
    const cursorDot = document.getElementById('cursorDot');
    const cursorOutline = document.getElementById('cursorOutline');

    if (cursorDot && cursorOutline) {
        let mouseX = 0, mouseY = 0;
        let outlineX = 0, outlineY = 0;
        let isMoving = false;

        // Linear interpolation (lerp) coefficient for smooth trailing outline
        const lerpFactor = 0.15; 

        window.addEventListener('mousemove', (e) => {
            mouseX = e.clientX;
            mouseY = e.clientY;
            
            // Show cursor elements on first movement
            if (!isMoving) {
                cursorDot.style.opacity = '1';
                cursorOutline.style.opacity = '1';
                isMoving = true;
            }

            // Dot moves instantly with mouse
            cursorDot.style.left = `${mouseX}px`;
            cursorDot.style.top = `${mouseY}px`;
        });

        // Loop to animate the outer cursor smoothly
        function updateCursor() {
            outlineX += (mouseX - outlineX) * lerpFactor;
            outlineY += (mouseY - outlineY) * lerpFactor;

            cursorOutline.style.left = `${outlineX}px`;
            cursorOutline.style.top = `${outlineY}px`;

            requestAnimationFrame(updateCursor);
        }
        updateCursor();

        // Hide when mouse leaves the document screen
        document.addEventListener('mouseleave', () => {
            cursorDot.style.opacity = '0';
            cursorOutline.style.opacity = '0';
            isMoving = false;
        });

        // Add hovering class to shrink/expand outline on interactable elements
        const clickables = document.querySelectorAll('a, button, .project-card, input, textarea, .filter-btn');
        clickables.forEach(item => {
            item.addEventListener('mouseenter', () => {
                cursorOutline.style.transform = 'translate(-50%, -50%) scale(1.5)';
                cursorOutline.style.borderColor = 'var(--color-accent)';
                cursorDot.style.transform = 'translate(-50%, -50%) scale(0.5)';
            });
            item.addEventListener('mouseleave', () => {
                cursorOutline.style.transform = 'translate(-50%, -50%) scale(1)';
                cursorOutline.style.borderColor = 'var(--color-accent)';
                cursorDot.style.transform = 'translate(-50%, -50%) scale(1)';
            });
        });
    }

    /* ==========================================================================
       2. MOBILE NAVIGATION BURGER MENU
       ========================================================================== */
    const mobileToggle = document.getElementById('mobileToggle');
    const navMenu = document.getElementById('navMenu');

    if (mobileToggle && navMenu) {
        mobileToggle.addEventListener('click', () => {
            mobileToggle.classList.toggle('active');
            navMenu.classList.toggle('active');
        });

        // Close menu when navigation link is clicked
        const navLinks = navMenu.querySelectorAll('.nav-link');
        navLinks.forEach(link => {
            link.addEventListener('click', () => {
                mobileToggle.classList.remove('active');
                navMenu.classList.remove('active');
            });
        });
    }

    /* ==========================================================================
       3. NAVIGATION HIGHLIGHT ON SCROLL (INTERSECTION OBSERVER)
       ========================================================================== */
    const sections = document.querySelectorAll('section');
    const navLinks = document.querySelectorAll('.nav-link');

    const observerOptions = {
        root: null,
        rootMargin: '-30% 0px -60% 0px', // Trigger when section occupies the upper-middle region
        threshold: 0
    };

    const sectionObserver = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                const activeId = entry.target.getAttribute('id');
                navLinks.forEach(link => {
                    link.classList.remove('active');
                    if (link.getAttribute('href') === `#${activeId}`) {
                        link.classList.add('active');
                    }
                });
            }
        });
    }, observerOptions);

    sections.forEach(section => {
        sectionObserver.observe(section);
    });

    /* ==========================================================================
       4. ANIMATED COUNTERS (STATS)
       ========================================================================== */
    const statsContainer = document.querySelector('.hero-stats');
    const statNumbers = document.querySelectorAll('.stat-number');

    if (statsContainer && statNumbers.length > 0) {
        let statsAnimated = false;

        const countUp = (element) => {
            const target = parseInt(element.getAttribute('data-target'), 10);
            const duration = 2000; // 2 seconds animation
            const start = 0;
            const startTime = performance.now();

            const animate = (currentTime) => {
                const elapsedTime = currentTime - startTime;
                const progress = Math.min(elapsedTime / duration, 1);
                
                // Quadratic easeOut function for standard natural easing
                const easeProgress = progress * (2 - progress);
                
                const currentValue = Math.floor(easeProgress * (target - start) + start);
                element.textContent = currentValue;

                if (progress < 1) {
                    requestAnimationFrame(animate);
                } else {
                    element.textContent = target; // Ensure exact final value is set
                }
            };

            requestAnimationFrame(animate);
        };

        const statsObserver = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting && !statsAnimated) {
                    statNumbers.forEach(num => countUp(num));
                    statsAnimated = true; // Run only once
                }
            });
        }, { threshold: 0.2 });

        statsObserver.observe(statsContainer);
    }

    /* ==========================================================================
       5. PORTFOLIO GRID FILTERING
       ========================================================================== */
    const filterButtons = document.querySelectorAll('.filter-btn');
    const projectCards = document.querySelectorAll('.project-card');

    if (filterButtons.length > 0 && projectCards.length > 0) {
        filterButtons.forEach(btn => {
            btn.addEventListener('click', () => {
                // Set active class
                filterButtons.forEach(b => b.classList.remove('active'));
                btn.classList.add('active');

                const filterValue = btn.getAttribute('data-filter');

                projectCards.forEach(card => {
                    const cardCategory = card.getAttribute('data-category');
                    
                    if (filterValue === 'all' || cardCategory === filterValue) {
                        card.style.display = 'flex';
                        // Trigger a slight layout force for clean animations
                        setTimeout(() => {
                            card.style.opacity = '1';
                            card.style.transform = 'scale(1)';
                        }, 50);
                    } else {
                        card.style.opacity = '0';
                        card.style.transform = 'scale(0.95)';
                        // Wait for transition before hiding completely
                        setTimeout(() => {
                            card.style.display = 'none';
                        }, 300);
                    }
                });
            });
        });
    }

    /* ==========================================================================
       6. HOVER VIDEO PREVIEWS
       ========================================================================== */
    projectCards.forEach(card => {
        const hoverVideo = card.querySelector('.card-hover-video');
        
        if (hoverVideo) {
            // Lazy load the video loops on hover to save initial site load time
            card.addEventListener('mouseenter', () => {
                if (hoverVideo.readyState === 0) {
                    // Triggers download of video media
                    hoverVideo.load();
                }
                
                // Muted playback promise handler to prevent autoplay issues
                const playPromise = hoverVideo.play();
                if (playPromise !== undefined) {
                    playPromise.catch(error => {
                        console.log('Hover video play failed:', error);
                    });
                }
            });

            card.addEventListener('mouseleave', () => {
                hoverVideo.pause();
                hoverVideo.currentTime = 0;
            });
        }
    });

    /* ==========================================================================
       7. VIDEO DETAILS OVERLAY MODAL
       ========================================================================== */
    const videoModal = document.getElementById('videoModal');
    const modalClose = document.getElementById('modalClose');
    const modalVideo = document.getElementById('modalVideo');
    const modalTag = document.getElementById('modalTag');
    const modalTitle = document.getElementById('modalTitle');
    const modalClient = document.getElementById('modalClient');
    const modalTools = document.getElementById('modalTools');
    const modalDesc = document.getElementById('modalDesc');

    if (videoModal && modalClose && modalVideo) {
        
        // Open modal on project card click
        projectCards.forEach(card => {
            card.addEventListener('click', (e) => {
                // Prevent modal opening if user targets a specific sub-button inside (none exist currently, but good practice)
                if (e.target.closest('a')) return;

                const videoSrc = card.getAttribute('data-video');
                const title = card.getAttribute('data-title');
                const desc = card.getAttribute('data-desc');
                const tools = card.getAttribute('data-tools');
                const client = card.getAttribute('data-client');
                const category = card.querySelector('.card-tag').textContent;

                // Populate modal content
                modalVideo.src = videoSrc;
                modalTitle.textContent = title;
                modalDesc.textContent = desc;
                modalTools.textContent = tools;
                modalClient.textContent = client;
                modalTag.textContent = category;

                // Open modal
                videoModal.classList.add('active');
                document.body.style.overflow = 'hidden'; // Stop background scrolling

                // Trigger video play
                modalVideo.load();
                modalVideo.play().catch(err => {
                    console.log('Modal video autoplay blocked:', err);
                });
            });
        });

        // Close modal function
        const closeModal = () => {
            videoModal.classList.remove('active');
            document.body.style.overflow = ''; // Restore scroll
            modalVideo.pause();
            modalVideo.src = ''; // Clear source to stop background buffer
        };

        modalClose.addEventListener('click', closeModal);

        // Close when clicking outside content area (on background backdrop)
        videoModal.addEventListener('click', (e) => {
            if (e.target === videoModal) {
                closeModal();
            }
        });

        // Close on Escape key
        window.addEventListener('keydown', (e) => {
            if (e.key === 'Escape' && videoModal.classList.contains('active')) {
                closeModal();
            }
        });
    }

    /* ==========================================================================
       8. CONTACT FORM SIMULATOR
       ========================================================================== */
    const contactForm = document.getElementById('contactForm');
    const submitBtn = document.getElementById('submitBtn');
    const formFeedback = document.getElementById('formFeedback');

    if (contactForm && submitBtn && formFeedback) {
        contactForm.addEventListener('submit', (e) => {
            e.preventDefault();

            // Set loading state
            submitBtn.disabled = true;
            const btnSpan = submitBtn.querySelector('span');
            const originalText = btnSpan.textContent;
            btnSpan.textContent = 'Sending Message...';
            submitBtn.style.opacity = '0.7';

            // Simulate form submission delay
            setTimeout(() => {
                // Success message
                formFeedback.className = 'form-feedback success';
                formFeedback.textContent = 'Thank you! Your message has been sent successfully. I will get back to you shortly.';
                
                // Reset form
                contactForm.reset();

                // Restore button
                submitBtn.disabled = false;
                btnSpan.textContent = originalText;
                submitBtn.style.opacity = '1';

                // Fade feedback out after 5 seconds
                setTimeout(() => {
                    formFeedback.style.display = 'none';
                }, 5000);

            }, 1200); // 1.2s simulated API delay
        });
    }
});
