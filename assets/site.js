/* Comportamiento compartido de todas las páginas. */
    window.addEventListener('DOMContentLoaded', () => {
      const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

      // assets/analytics.js crea gtag
      const track = (name, params = {}) => {
        try {
          if (typeof window.gtag === 'function') window.gtag('event', name, params);
        } catch (e) {}
      };
      document.addEventListener('click', (e) => {
        const a = e.target.closest('a[data-track], button[data-track]');
        if (a && a.dataset.track !== 'whatsapp') track(a.dataset.track); // WhatsApp ya lo cuenta analytics.js
      });
      let simTracked = false;
      document.querySelectorAll('#simPrice,#simYears,#simConfotur').forEach(el => el.addEventListener('input', () => {
        if (!simTracked) { simTracked = true; track('simulator_used'); }
      }));

      // Formulario de contacto: arma el mensaje y lo envía por WhatsApp o correo
      const leadForm = document.getElementById('leadForm');
      if (leadForm) {
        const v = (id) => ((document.getElementById(id) || {}).value || '').trim();
        // Solo el negocio elegido, nunca lo que escribió la persona
        const negocio = () => {
          const t = v('leadInterest').toLowerCase();
          return /apartamento/.test(t) ? 'alveare' : /web/.test(t) ? 'isapromord' : /administra/.test(t) ? 'wise' : t ? 'otro' : (document.body.dataset.page || 'sin_elegir');
        };
        const build = () => {
          const err = document.getElementById('leadError');
          if (!v('leadName') || !document.getElementById('leadConsent').checked) {
            err.textContent = 'Escribe tu nombre y acepta el aviso para continuar.';
            err.hidden = false;
            return null;
          }
          err.hidden = true;
          const extra = [['Presupuesto', 'leadBudget'], ['Zona', 'leadZone'], ['Resido en', 'leadResidence']]
            .filter(([, id]) => document.getElementById(id)).map(([k, id]) => `${k}: ${v(id) || 'n/d'}. `).join('');
          return `Hola Howard, soy ${v('leadName')}. Me interesa: ${v('leadInterest') || 'n/d'}. Tel: ${v('leadPhone') || 'n/d'}. ${extra}${v('leadMsg')}`.trim();
        };
        document.getElementById('leadWa').addEventListener('click', () => {
          const m = build();
          if (m) { track('generate_lead', { via: 'whatsapp', negocio: negocio() }); track('whatsapp_click', { ubicacion: 'formulario' }); window.open('https://wa.me/18294554783?text=' + encodeURIComponent(m + ' (desde formulario de ' + location.hostname + location.pathname + ')'), '_blank', 'noopener'); }
        });
        document.getElementById('leadMail').addEventListener('click', () => {
          const m = build();
          if (m) { track('generate_lead', { via: 'email', negocio: negocio() }); track('email_click', { ubicacion: 'formulario' }); window.location.href = 'mailto:howard@alveare.do?subject=' + encodeURIComponent('Consulta desde la web de Howard Luna') + '&body=' + encodeURIComponent(m); }
        });
      }

      // 1. WORD-BY-WORD SPLIT FOR APPLE KEYNOTE SCRUB REVEAL
      const scrubEl = document.getElementById('scrubStatement');
      if (scrubEl) {
        const accents = new Set(['historial', 'real,', 'rentabilidad', 'blindamos', 'capital']);
        const words = scrubEl.textContent.trim().split(/\s+/);
        scrubEl.innerHTML = words.map(w => {
          const clean = w.toLowerCase();
          const cls = accents.has(clean) ? 'scrub-word accent' : 'scrub-word';
          return `<span class="${cls}">${w}</span>`;
        }).join(' ');
      }

      // 2. LENIS SMOOTH SCROLL + GSAP SCROLLTRIGGER ENGINE
      let lenis = null;
      if (!reduceMotion && typeof Lenis !== 'undefined' && matchMedia('(hover: hover) and (pointer: fine)').matches) {
        lenis = new Lenis({ lerp: 0.085, smoothWheel: true, syncTouch: false });
        window.__hlLenis = lenis;
        if (typeof gsap !== 'undefined' && typeof ScrollTrigger !== 'undefined') {
          gsap.registerPlugin(ScrollTrigger);
          lenis.on('scroll', ScrollTrigger.update);
          gsap.ticker.add((time) => lenis.raf(time * 1000));
          gsap.ticker.lagSmoothing(0);
        } else {
          function raf(time) { lenis.raf(time); requestAnimationFrame(raf); }
          requestAnimationFrame(raf);
        }
      } else if (typeof gsap !== 'undefined' && typeof ScrollTrigger !== 'undefined') {
        gsap.registerPlugin(ScrollTrigger);
      }

      // Smooth anchor links
      document.querySelectorAll('a[href^="#"]').forEach(a => {
        a.addEventListener('click', (e) => {
          const target = document.querySelector(a.getAttribute('href'));
          if (target) {
            e.preventDefault();
            if (lenis) lenis.scrollTo(target, { offset: -92, duration: 1.15 });
            else target.scrollIntoView({ behavior: 'smooth' });
          }
        });
      });

      // Scroll Progress & Dynamic Island Nav State
      const progressBar = document.getElementById('scrollProgress');
      const navShell = document.getElementById('navShell');
      const updateScrollUI = () => {
        const y = window.scrollY;
        const max = document.documentElement.scrollHeight - window.innerHeight;
        if (progressBar && max > 0) progressBar.style.transform = `scaleX(${Math.min(y / max, 1)})`;
        if (navShell) navShell.classList.toggle('is-scrolled', y > 48);
      };
      window.addEventListener('scroll', updateScrollUI, { passive: true });
      updateScrollUI();

      // 3. GSAP ANIMATIONS (HERO ENTRANCE, PARALLAX, SCRUB MANIFESTO, REVEALS)
      if (reduceMotion) {
        document.querySelectorAll('.reveal-up').forEach(el => { el.style.opacity = 1; el.style.transform = 'none'; });
        document.querySelectorAll('.scrub-word').forEach(w => w.classList.add('is-lit'));
      } else if (typeof gsap !== 'undefined') {
        gsap.from('.hero-stagger', {
          y: 32, opacity: 0, duration: 0.95, stagger: 0.11, ease: 'power3.out', clearProps: 'transform,opacity',
          scrollTrigger: { trigger: '.hero.intro', start: 'top 75%', once: true }
        });

        if (typeof ScrollTrigger !== 'undefined') {
          // Parallax Background Tower
          gsap.to('#heroParallaxImg', {
            yPercent: 18, scale: 1.0, ease: 'none',
            scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true }
          });


          // Apple Keynote Word-by-Word Scrub
          const scrubWords = document.querySelectorAll('.scrub-word');
          if (scrubWords.length) {
            ScrollTrigger.create({
              trigger: '.manifesto-band',
              start: 'top 78%',
              end: 'bottom 45%',
              scrub: 0.4,
              onUpdate: (self) => {
                const litCount = Math.floor(self.progress * (scrubWords.length + 2));
                scrubWords.forEach((w, idx) => w.classList.toggle('is-lit', idx <= litCount));
              }
            });
          }

          // Smooth Upward Reveals (fast-scroll safe)
          document.querySelectorAll('.reveal-up').forEach((el) => {
            gsap.to(el, {
              y: 0, opacity: 1, duration: 0.8, ease: 'power3.out',
              scrollTrigger: { trigger: el, start: 'top 95%', fastScrollEnd: true, once: true }
            });
          });
          // Safety net for instant anchor jumps past reveal triggers
          window.addEventListener('scroll', () => {
            document.querySelectorAll('.reveal-up').forEach(el => {
              const rect = el.getBoundingClientRect();
              if (rect.top < window.innerHeight * 1.05) {
                el.style.opacity = '1';
                el.style.transform = 'translateY(0)';
              }
            });
          }, { passive: true });

          // Sticky Split-Screen Story Step Sync
          const storyCards = document.querySelectorAll('.story-card');
          const stickyImgs = document.querySelectorAll('#stickyFrame img');
          const capTitle = document.getElementById('stickyCaptionTitle');
          const capSub = document.getElementById('stickyCaptionSub');
          const stepBadge = document.getElementById('stickyStepBadge');

          const setActiveStep = (idx) => {
            storyCards.forEach((c, i) => c.classList.toggle('is-active', i === idx));
            stickyImgs.forEach((im, i) => im.classList.toggle('is-active', i === idx));
            const activeCard = storyCards[idx];
            if (stepBadge) {
              stepBadge.textContent = `0${idx + 1} / 04`;
            }
          };

          storyCards.forEach((card, idx) => {
            card.addEventListener('click', () => setActiveStep(idx));
            ScrollTrigger.create({
              trigger: card,
              start: 'top 56%',
              end: 'bottom 44%',
              onEnter: () => setActiveStep(idx),
              onEnterBack: () => setActiveStep(idx)
            });
          });
        }
      } else {
        document.querySelectorAll('.reveal-up').forEach(el => { el.style.opacity = 1; el.style.transform = 'none'; });
        document.querySelectorAll('.scrub-word').forEach(w => w.classList.add('is-lit'));
      }

      // 4. 3D TILT + CURSOR SPOTLIGHT ON EXECUTIVE PORTRAIT
      const tiltCard = document.getElementById('portraitTilt');
      if (!reduceMotion && tiltCard && window.matchMedia('(pointer: fine)').matches) {
        tiltCard.addEventListener('mousemove', (e) => {
          const r = tiltCard.getBoundingClientRect();
          const x = (e.clientX - r.left) / r.width;
          const y = (e.clientY - r.top) / r.height;
          const rotY = (x - 0.5) * 10;
          const rotX = (0.5 - y) * 10;
          tiltCard.style.setProperty('--mx', `${x * 100}%`);
          tiltCard.style.setProperty('--my', `${y * 100}%`);
          tiltCard.style.transform = `rotateX(${rotX}deg) rotateY(${rotY}deg)`;
        });
        tiltCard.addEventListener('mouseleave', () => {
          tiltCard.style.transform = 'rotateX(0deg) rotateY(0deg)';
        });
      }

      // 5. MAGNETIC CTAs
      if (!reduceMotion && window.matchMedia('(pointer: fine)').matches) {
        document.querySelectorAll('.magnetic').forEach(btn => {
          btn.addEventListener('mousemove', (e) => {
            const r = btn.getBoundingClientRect();
            const dx = (e.clientX - r.left - r.width / 2) * 0.18;
            const dy = (e.clientY - r.top - r.height / 2) * 0.22;
            btn.style.transform = `translate3d(${dx}px, ${dy}px, 0)`;
          });
          btn.addEventListener('mouseleave', () => {
            btn.style.transform = 'translate3d(0, 0, 0)';
          });
        });
      }

      // 6. PORTFOLIO CATEGORY FILTERS
      const filterBtns = document.querySelectorAll('.filter-btn');
      const projectCards = document.querySelectorAll('.project-card');
      filterBtns.forEach(btn => {
        btn.addEventListener('click', () => {
          filterBtns.forEach(b => { b.classList.remove('is-active'); b.setAttribute('aria-pressed', 'false'); });
          btn.classList.add('is-active'); btn.setAttribute('aria-pressed', 'true');
          const cat = btn.dataset.filter;
          projectCards.forEach(card => {
            const show = cat === 'all' || card.dataset.category === cat || card.dataset.category === 'always';
            card.classList.toggle('is-hidden', !show);
          });
          if (typeof ScrollTrigger !== 'undefined') ScrollTrigger.refresh();
        });
      });

      // 7. INTERACTIVE CONFOTUR & PLUSVALÍA SIMULATOR
      const priceInput = document.getElementById('simPrice');
      const yearsInput = document.getElementById('simYears');
      const confoturInput = document.getElementById('simConfotur');
      const fmtUSD = (n) => 'US$ ' + Math.round(n).toLocaleString('en-US');

      const updateSim = () => {
        const price = Number(priceInput.value);
        const years = Number(yearsInput.value);
        const hasConfotur = confoturInput.checked;

        // Referential DR calculations: 3% transfer tax; 1% annual IPI over ~US$170k exempt threshold
        const transferSaved = hasConfotur ? price * 0.03 : 0;
        const ipiTaxable = Math.max(0, price - 170000);
        const ipiSaved = hasConfotur ? ipiTaxable * 0.01 * years : 0;
        const equityGain = price * (Math.pow(1.06, years) - 1);
        const downPayment = price * 0.20;
        const totalBenefit = transferSaved + ipiSaved; // solo impuestos; la posible subida va aparte

        document.getElementById('simPriceOut').textContent = fmtUSD(price);
        document.getElementById('simYearsOut').textContent = `${years} años`;
        document.getElementById('simTransferOut').textContent = fmtUSD(transferSaved);
        document.getElementById('simIpiOut').textContent = fmtUSD(ipiSaved);
        document.getElementById('simEquityOut').textContent = fmtUSD(equityGain);
        document.getElementById('simDownOut').textContent = fmtUSD(downPayment);
        document.getElementById('simTotalBenefit').textContent = fmtUSD(totalBenefit);

        const msg = encodeURIComponent(
          `Hola Howard, simulé mi inversión en tu web: Presupuesto ${fmtUSD(price)}, horizonte ${years} años, CONFOTUR: ${hasConfotur ? 'Sí' : 'No'} (ahorro en impuestos ${fmtUSD(totalBenefit)}). ¿Qué proyectos verificados me recomiendas? (desde calculadora de ${location.hostname + location.pathname})`
        );
        document.getElementById('simWaBtn').href = `https://wa.me/18294554783?text=${msg}`;
      };
      if (priceInput && yearsInput && confoturInput) {
        [priceInput, yearsInput, confoturInput].forEach(el => el.addEventListener('input', updateSim));
        updateSim();
      }

      // 8. FAQ ACCORDION
      document.querySelectorAll('.faq-trigger').forEach(trigger => {
        trigger.addEventListener('click', () => {
          const item = trigger.parentElement;
          const panel = trigger.nextElementSibling;
          const isOpen = item.classList.contains('is-open');
          document.querySelectorAll('.faq-item').forEach(i => {
            i.classList.remove('is-open');
            i.querySelector('.faq-trigger').setAttribute('aria-expanded', 'false');
            i.querySelector('.faq-panel').style.maxHeight = null;
          });
          if (!isOpen) {
            item.classList.add('is-open');
            trigger.setAttribute('aria-expanded', 'true');
            panel.style.maxHeight = panel.scrollHeight + 'px';
          }
        });
      });
    });
