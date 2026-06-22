/* ==========================================================================
   TaskFlow Interactive Script
   ========================================================================== */

document.addEventListener('DOMContentLoaded', () => {
    // ----------------------------------------------------------------------
    // 1. Theme Management (Light / Dark Mode)
    // ----------------------------------------------------------------------
    const themeToggleBtn = document.getElementById('theme-toggle');
    const body = document.body;

    // Check saved theme in localStorage or default to system preference (dark theme is default)
    const savedTheme = localStorage.getItem('theme');
    
    if (savedTheme) {
        body.className = savedTheme;
    } else {
        // Default to dark theme
        body.classList.add('dark-theme');
    }

    themeToggleBtn.addEventListener('click', () => {
        if (body.classList.contains('dark-theme')) {
            body.classList.replace('dark-theme', 'light-theme');
            localStorage.setItem('theme', 'light-theme');
        } else {
            body.classList.replace('light-theme', 'dark-theme');
            localStorage.setItem('theme', 'dark-theme');
        }
    });

    // ----------------------------------------------------------------------
    // 2. Responsive Mobile Menu Navigation
    // ----------------------------------------------------------------------
    const menuToggle = document.getElementById('menu-toggle');
    const navMenu = document.getElementById('nav-menu');
    const navLinks = document.querySelectorAll('.nav-link');

    // Toggle menu visibility
    menuToggle.addEventListener('click', () => {
        const isExpanded = menuToggle.getAttribute('aria-expanded') === 'true';
        menuToggle.setAttribute('aria-expanded', !isExpanded);
        navMenu.classList.toggle('open');
    });

    // Close menu when a link is clicked
    navLinks.forEach(link => {
        link.addEventListener('click', () => {
            menuToggle.setAttribute('aria-expanded', 'false');
            navMenu.classList.remove('open');
        });
    });

    // Close menu if user clicks outside of navigation area
    document.addEventListener('click', (e) => {
        if (!navMenu.contains(e.target) && !menuToggle.contains(e.target) && navMenu.classList.contains('open')) {
            menuToggle.setAttribute('aria-expanded', 'false');
            navMenu.classList.remove('open');
        }
    });

    // ----------------------------------------------------------------------
    // 3. Sticky Navbar Handling
    // ----------------------------------------------------------------------
    const navbar = document.getElementById('navbar');
    
    window.addEventListener('scroll', () => {
        if (window.scrollY > 50) {
            navbar.classList.add('scrolled');
        } else {
            navbar.classList.remove('scrolled');
        }
    });

    // ----------------------------------------------------------------------
    // 4. Smooth Scrolling & Active Menu Link Highlighting
    // ----------------------------------------------------------------------
    const sections = document.querySelectorAll('section[id]');
    
    const navObserverOptions = {
        root: null,
        rootMargin: '-30% 0px -60% 0px', // Trigger active state when section takes up middle of page
        threshold: 0
    };

    const navObserver = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                const sectionId = entry.target.getAttribute('id');
                
                navLinks.forEach(link => {
                    link.classList.remove('active');
                    if (link.getAttribute('href') === `#${sectionId}`) {
                        link.classList.add('active');
                    }
                });
            }
        });
    }, navObserverOptions);

    sections.forEach(section => {
        navObserver.observe(section);
    });

    // ----------------------------------------------------------------------
    // 5. Animated Stats Counter (Intersection Observer triggered)
    // ----------------------------------------------------------------------
    const statsSection = document.getElementById('stats');
    const statNumbers = document.querySelectorAll('.stat-number');
    let hasCounted = false;

    // Helper function to format number string
    const formatNumber = (num, target) => {
        if (target === 50000) {
            return `${Math.floor(num / 1000)}K+`;
        }
        if (target === 120) {
            return `${Math.floor(num)}+`;
        }
        if (target === 99.9) {
            return `${num.toFixed(1)}%`;
        }
        if (target === 10000000) {
            return `${Math.floor(num / 1000000)}M+`;
        }
        return Math.floor(num);
    };

    const startCounting = () => {
        const duration = 2000; // 2 seconds animation
        const frameRate = 1000 / 60; // 60 FPS
        const totalFrames = Math.round(duration / frameRate);

        statNumbers.forEach(stat => {
            const target = parseFloat(stat.getAttribute('data-target'));
            let currentFrame = 0;

            const counterInterval = setInterval(() => {
                currentFrame++;
                const progress = currentFrame / totalFrames;
                
                // Ease out cubic logic for smooth landing speed
                const easeProgress = 1 - Math.pow(1 - progress, 3);
                const currentValue = target * easeProgress;

                stat.textContent = formatNumber(currentValue, target);

                if (currentFrame >= totalFrames) {
                    stat.textContent = formatNumber(target, target);
                    clearInterval(counterInterval);
                }
            }, frameRate);
        });
    };

    const statsObserver = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting && !hasCounted) {
                hasCounted = true;
                startCounting();
            }
        });
    }, { threshold: 0.3 });

    if (statsSection) {
        statsObserver.observe(statsSection);
    }

    // ----------------------------------------------------------------------
    // 6. Contact Form Validation and Submission Simulation
    // ----------------------------------------------------------------------
    const contactForm = document.getElementById('contact-form');
    const formSuccess = document.getElementById('form-success');
    const formError = document.getElementById('form-error');
    const submitBtn = document.getElementById('submit-btn');

    // Input fields & error labels
    const fields = {
        name: {
            input: document.getElementById('name'),
            error: document.getElementById('name-error'),
            validate: (value) => {
                if (!value.trim()) return 'Name is required';
                if (value.trim().length < 2) return 'Name must be at least 2 characters';
                return '';
            }
        },
        email: {
            input: document.getElementById('email'),
            error: document.getElementById('email-error'),
            validate: (value) => {
                if (!value.trim()) return 'Email is required';
                const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
                if (!emailRegex.test(value.trim())) return 'Please enter a valid email address';
                return '';
            }
        },
        message: {
            input: document.getElementById('message'),
            error: document.getElementById('message-error'),
            validate: (value) => {
                if (!value.trim()) return 'Message is required';
                if (value.trim().length < 10) return 'Message must be at least 10 characters';
                return '';
            }
        }
    };

    // Real-time validation on input change
    Object.keys(fields).forEach(key => {
        const field = fields[key];
        
        ['input', 'blur'].forEach(eventName => {
            field.input.addEventListener(eventName, () => {
                const errorMsg = field.validate(field.input.value);
                field.error.textContent = errorMsg;
                
                if (errorMsg) {
                    field.input.style.borderColor = '#EF4444';
                } else {
                    field.input.style.borderColor = '';
                }
            });
        });
    });

    // Form Submission
    contactForm.addEventListener('submit', (e) => {
        e.preventDefault();
        
        // Hide previous banners
        formSuccess.style.display = 'none';
        formError.style.display = 'none';
        
        let hasErrors = false;
        
        // Validate all fields on submit
        Object.keys(fields).forEach(key => {
            const field = fields[key];
            const errorMsg = field.validate(field.input.value);
            field.error.textContent = errorMsg;
            
            if (errorMsg) {
                field.input.style.borderColor = '#EF4444';
                hasErrors = true;
            } else {
                field.input.style.borderColor = '';
            }
        });

        if (hasErrors) {
            formError.style.display = 'flex';
            document.getElementById('error-message-text').textContent = 'Please correct the errors in the form before submitting.';
            formError.scrollIntoView({ behavior: 'smooth', block: 'center' });
            return;
        }

        // Simulating API Call
        submitBtn.disabled = true;
        const originalBtnText = submitBtn.textContent;
        submitBtn.textContent = 'Sending message...';

        setTimeout(() => {
            // Success State
            formSuccess.style.display = 'flex';
            contactForm.reset();
            
            // Restore button
            submitBtn.disabled = false;
            submitBtn.textContent = originalBtnText;
            
            // Scroll to success banner
            formSuccess.scrollIntoView({ behavior: 'smooth', block: 'center' });
            
            // Reset borders
            Object.keys(fields).forEach(key => {
                fields[key].input.style.borderColor = '';
            });
        }, 1500);
    });
});
