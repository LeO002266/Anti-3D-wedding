document.addEventListener("DOMContentLoaded", () => {
    
    // Register GSAP plugins
    gsap.registerPlugin(ScrollTrigger);



    /* ====================================
       PRELOADER LOGIC
       ==================================== */
    const tlPreloader = gsap.timeline({
        onComplete: () => {
            const prel = document.getElementById('preloader');
            if(prel) prel.style.display = 'none';
            // Start Lenis smooth scroll after preloader
        }
    });

    // Injects the Taj Mahal Background early
    const tajContainer = document.getElementById('bg-taj-wrapper');
    let tajPaths = [];
    if (tajContainer && typeof tajSvgContent !== 'undefined') {
        tajContainer.innerHTML = tajSvgContent;
        
        let allPaths = Array.from(tajContainer.querySelectorAll('path'));
        // The first path is the massive #F8ECE6 sky which breaks our cinematic dark mode.
        if(allPaths.length > 0) {
            allPaths[0].remove();
            allPaths.shift();
        }
        tajPaths = allPaths;
        gsap.set(tajPaths, { opacity: 0, y: (i) => 15 + (i % 3) * 5, scale: 0.98, transformOrigin: "50% 50%" });
        
        // Force the raw SVG to responsively slice and cover the entire screen from bottom-center
        const svgElement = tajContainer.querySelector('svg');
        if (svgElement) {
            svgElement.setAttribute('preserveAspectRatio', 'xMidYMax slice');
            svgElement.style.width = '100vw';
            svgElement.style.height = '100vh';
        }
        
        // Mouse Tracking for Parallax on the Taj Background
        let mouseX = 0, mouseY = 0;
        window.addEventListener('mousemove', (e) => {
            mouseX = (e.clientX / window.innerWidth - 0.5) * 100; // Increased to 50px drift
            mouseY = (e.clientY / window.innerHeight - 0.5) * 100;
            gsap.to(tajContainer, {
                x: -mouseX, 
                y: -mouseY,
                duration: 1.5,
                ease: "power2.out" 
            });
        });
    }

    tlPreloader.to('.hindi-text', { opacity: 1, duration: 2, ease: "power2.inOut" })
               .to('.preloader-brand', { opacity: 1, duration: 1.5, ease: "power2.inOut" }, "-=1")
               .to('.loader-line', { width: "100%", duration: 2, ease: "expo.inOut" }, "-=1.5")
               .to('.preloader', { yPercent: -100, duration: 1.5, ease: "expo.inOut" })
               // Vogue Hero Entrance
               .from(".blessing-badge", {
                   y: 30, opacity: 0, duration: 2, ease: "power3.out"
               }, "-=1.0")
               .from(".hero-title .name-block, .hero-title .amp", {
                   y: 80,
                   opacity: 0,
                   duration: 1.8,
                   stagger: 0.2,
                   ease: "expo.out",
               }, "-=1.5")
               .from(".cinema-meta, .scroll-indicator", {
                   opacity: 0,
                   duration: 2,
                   ease: "power2.inOut"
               }, "-=1.2");

    // "Fly Past Camera" Cinematic Transition (Optimized for GPU)
    // 1. Fade out the supporting elements early so they don't clutter the camera
    gsap.to('.blessing-badge, .cinema-meta, .scroll-indicator, .hero-bg-glow', {
        scrollTrigger: {
            trigger: '.section-hero',
            start: "top top",
            end: "30% top",
            scrub: true,
        },
        opacity: 0,
        ease: "none"
    });

    // 2. Hardware-accelerated zoom only on the raw vector text
    gsap.to('.hero-title', {
        scrollTrigger: {
            trigger: '.section-hero',
            start: "top top",
            end: "+=120%", // Keep it pinned slightly longer for a dramatic entry into the next section
            scrub: 0.5, // 0.5 smoothing stops the scroll lag entirely
            pin: true, 
        },
        scale: 25,          // Massive zoom
        opacity: 0,         
        textShadow: "0px 0px 0px rgba(0,0,0,0)", // Turn off CSS text shadow dynamically while zooming to save immense GPU load
        ease: "power2.in"
    });

    // Form the Taj Mahal background gradually as the user scrolls to the footer
    if (tajPaths.length > 0) {
        gsap.to(tajPaths, {
            scrollTrigger: {
                trigger: document.body,
                start: "top top",
                end: "bottom bottom",
                scrub: 1, // Smooth scrolling scrub
            },
            opacity: 1,
            y: 0,
            scale: 1,
            stagger: 0.05, // Drastically stagger across the full scroll
            ease: "none" // Evenly distributed along scroll length
        });
    }

    /* ====================================
       LENIS SMOOTH SCROLLING
       ==================================== */
    const lenis = new Lenis({
        duration: 1.2,
        easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)), // https://easings.net
        smooth: true,
    });

    // Sycn GSAP and Lenis
    lenis.on('scroll', ScrollTrigger.update);
    gsap.ticker.add((time) => {
        lenis.raf(time * 1000);
    });
    gsap.ticker.lagSmoothing(0, 0);

    function raf(time) {
        lenis.raf(time);
        requestAnimationFrame(raf);
    }
    requestAnimationFrame(raf);




    /* ====================================
       GSAP SCROLL ANIMATIONS
       ==================================== */
       


    // Fade up reveals for editorial boxes
    gsap.utils.toArray('.fade-up').forEach(element => {
        gsap.to(element, {
            scrollTrigger: {
                trigger: element,
                start: "top 85%", // Trigger when top of element hits 85% of screen
            },
            y: 0,
            opacity: 1,
            duration: 1.2,
            ease: "power3.out"
        });
    });

    // Cinematic "Curtain Reveal" for Vogue-style Images
    gsap.utils.toArray('.reveal-wrap').forEach(wrap => {
        const img = wrap.querySelector('.reveal-img');
        if(!img) return;
        
        // Ensure initial states are locked before animating
        gsap.set(wrap, { clipPath: "inset(0% 0% 100% 0%)" });
        gsap.set(img, { scale: 1.3 });

        let tlReveal = gsap.timeline({
            scrollTrigger: {
                trigger: wrap,
                start: "top 80%", // Animates just as the arch is visible
            }
        });
        
        // Curtain slides open while the image dramatically zooms out
        tlReveal.to(wrap, {
            clipPath: "inset(0% 0% 0% 0%)",
            duration: 1.8,
            ease: "expo.inOut"
        }).to(img, {
            scale: 1.0,
            duration: 2.5,
            ease: "power3.out"
        }, "-=1.8"); // Synced with the curtain 
    });

    // Custom GSAP Text Splitter & Stagger
    document.querySelectorAll('.editorial-text, .editorial-heading, .t-title, .hero-sub p').forEach(el => {
        // Skip splitting if it already contains HTML other than simple <br>
        if (el.innerHTML.includes('<span') || el.innerHTML.includes('<div') || el.children.length > 1) {
            return;
        }
        
        // Split by <br> safely
        let newHtml = '';
        el.innerHTML.split(/<br\s*\/?>/i).forEach((line, index, arr) => {
            const words = line.split(' ');
            words.forEach(word => {
                if(word.trim() === '') return;
                newHtml += `<span class="word-wrap"><span class="word">${word}</span></span> `;
            });
            if(index < arr.length - 1) newHtml += '<br>';
        });
        el.innerHTML = newHtml;

        gsap.to(el.querySelectorAll('.word'), {
            scrollTrigger: {
                trigger: el,
                start: "top 90%", // Start animating when text enters slightly
            },
            y: 0,
            duration: 1.2,
            stagger: 0.03, // Small delay between each word creates a beautiful ripple
            ease: "power3.out"
        });
    });

    // Image Parallax Effect
    gsap.utils.toArray('.parallax-img').forEach(img => {
        // Initially set scale larger so parallax doesn't show edges
        gsap.set(img, { scale: 1.2 });
        
        gsap.to(img, {
            scrollTrigger: {
                trigger: img.parentElement,
                start: "top bottom",
                end: "bottom top",
                scrub: true
            },
            yPercent: 15, // Image moves slightly slower than scroll
            ease: "none"
        });
    });

    // Horizontal Scroll Gallery
    const track = document.querySelector('.horizontal-track');
    const scrollContainer = document.querySelector('.horizontal-scroll-container');
    
    if(track && scrollContainer) {
        gsap.to(track, {
            // Function to recalculate dynamic width on resize
            x: () => -(track.scrollWidth - window.innerWidth + 100), 
            ease: "none",
            scrollTrigger: {
                trigger: scrollContainer,
                pin: true, // pin the section wrapper
                scrub: 1,
                start: "center center", // wait until it is vertically centered before sliding
                end: () => "+=" + track.scrollWidth, // scroll length = total track length
                invalidateOnRefresh: true, // recalculates width if screen is resized
                onUpdate: (self) => {
                     // Add subtle velocity skew to images
                     let velocity = self.getVelocity();
                     gsap.to('.h-img-wrap', {
                         skewX: velocity * -0.002,
                         duration: 0.5,
                         ease: "power3.out",
                         overwrite: "auto"
                     });
                     // Resets to 0 quickly
                     gsap.to('.h-img-wrap', {
                         skewX: 0,
                         duration: 0.8,
                         delay: 0.1,
                         ease: "power3.out",
                         overwrite: "auto"
                     });
                }
            }
        });
    }

    /* ====================================
       COUNTDOWN TIMER
       ==================================== */
    const weddingDate = new Date('2026-12-25T20:00:00+05:30'); // 8 PM IST
    function updateCountdown() {
        const now = new Date();
        const diff = weddingDate - now;
        if (diff <= 0) {
            document.getElementById('cd-days').textContent = '0';
            document.getElementById('cd-hours').textContent = '0';
            document.getElementById('cd-minutes').textContent = '0';
            document.getElementById('cd-seconds').textContent = '0';
            return;
        }
        const days = Math.floor(diff / (1000 * 60 * 60 * 24));
        const hours = Math.floor((diff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
        const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
        const seconds = Math.floor((diff % (1000 * 60)) / 1000);
        document.getElementById('cd-days').textContent = days;
        document.getElementById('cd-hours').textContent = String(hours).padStart(2, '0');
        document.getElementById('cd-minutes').textContent = String(minutes).padStart(2, '0');
        document.getElementById('cd-seconds').textContent = String(seconds).padStart(2, '0');
    }
    updateCountdown();
    setInterval(updateCountdown, 1000);

    /* ====================================
       GENERAL UI LOGIC
       ==================================== */
    
    // RSVP Form submit via Netlify Forms
    const rsvpForm = document.getElementById("rsvp-form");
    if(rsvpForm) {
        rsvpForm.addEventListener("submit", async (e) => {
            e.preventDefault();
            const msg = document.getElementById("rsvp-msg");
            const btn = rsvpForm.querySelector('button[type="submit"]');
            btn.textContent = "Sending...";
            btn.disabled = true;

            try {
                const response = await fetch('/', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
                    body: new URLSearchParams(new FormData(rsvpForm)).toString(),
                });

                if (response.ok) {
                    msg.textContent = "We look forward to celebrating with you.";
                    msg.classList.remove("hidden");
                    gsap.from(msg, { y: 10, opacity: 0, duration: 0.5 });
                    rsvpForm.reset();
                } else {
                    msg.textContent = "Something went wrong. Please try again.";
                    msg.classList.remove("hidden");
                }
            } catch (err) {
                msg.textContent = "Something went wrong. Please try again.";
                msg.classList.remove("hidden");
            }

            btn.textContent = "Confirm";
            btn.disabled = false;
        });
    }

});
