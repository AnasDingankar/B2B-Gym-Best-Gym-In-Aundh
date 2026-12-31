/* ==========================================================================
   B2B GYM — Interactions & form handling
   ========================================================================== */
(function () {
  'use strict';

  const $ = (s, root = document) => root.querySelector(s);
  const $$ = (s, root = document) => Array.from(root.querySelectorAll(s));
  const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const WHATSAPP_BASE = 'https://wa.me/919422321788?text=';

  /* ---------- Header & scroll state ---------- */
  const header = $('#siteHeader');
  const navLinks = $$('.nav a[href^="#"]');
  const onScroll = () => {
    header.classList.toggle('is-scrolled', window.scrollY > 40);
    if (window.scrollY < 160) navLinks.forEach(link => link.classList.remove('is-active'));
  };
  onScroll();
  window.addEventListener('scroll', onScroll, { passive: true });

  const sections = navLinks.map(a => document.querySelector(a.getAttribute('href'))).filter(Boolean);
  if ('IntersectionObserver' in window && sections.length) {
    const navObserver = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (!entry.isIntersecting) return;
        const id = '#' + entry.target.id;
        navLinks.forEach(link => link.classList.toggle('is-active', link.getAttribute('href') === id));
      });
    }, { rootMargin: '-35% 0px -55% 0px' });
    sections.forEach(s => navObserver.observe(s));
  }

  /* ---------- Mobile navigation ---------- */
  const menuToggle = $('#menuToggle');
  const mobileNav = $('#mobileNav');
  const setMenu = open => {
    menuToggle.setAttribute('aria-expanded', String(open));
    menuToggle.setAttribute('aria-label', open ? 'Close navigation menu' : 'Open navigation menu');
    mobileNav.classList.toggle('is-open', open);
    mobileNav.setAttribute('aria-hidden', String(!open));
    document.body.classList.toggle('menu-open', open);
    if (open) {
      $$('.mobile-link', mobileNav).forEach((link, i) => {
        link.style.transitionDelay = `${0.05 + i * 0.04}s`;
      });
    }
  };
  menuToggle.addEventListener('click', () => setMenu(menuToggle.getAttribute('aria-expanded') !== 'true'));
  $$('a', mobileNav).forEach(a => a.addEventListener('click', () => setMenu(false)));
  document.addEventListener('keydown', e => { if (e.key === 'Escape') setMenu(false); });

  /* ---------- Reveal on scroll ---------- */
  const revealEls = $$('.reveal');
  if (prefersReduced || !('IntersectionObserver' in window)) {
    revealEls.forEach(el => el.classList.add('is-visible'));
  } else {
    const revealObserver = new IntersectionObserver((entries, obs) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          obs.unobserve(entry.target);
        }
      });
    }, { threshold: 0.08, rootMargin: '0px 0px -40px 0px' });
    revealEls.forEach(el => revealObserver.observe(el));
  }

  /* ---------- Program filters ---------- */
  const programCards = $$('.program-card');
  $$('.filter-btn[data-filter]').forEach(btn => {
    btn.addEventListener('click', () => {
      $$('.filter-btn[data-filter]').forEach(b => b.classList.toggle('is-active', b === btn));
      const filter = btn.dataset.filter;
      programCards.forEach(card => {
        const show = filter === 'all' || card.dataset.category === filter;
        card.classList.toggle('is-hidden', !show);
        if (show) card.classList.add('is-visible');
      });
    });
  });

  /* ---------- Gallery filters & lightbox ---------- */
  const galleryItems = $$('.gallery-item');
  $$('[data-gallery]').forEach(btn => {
    btn.addEventListener('click', () => {
      $$('[data-gallery]').forEach(b => {
        b.classList.toggle('is-active', b === btn);
        b.style.background = b === btn ? 'var(--forest-900)' : 'transparent';
        b.style.color = b === btn ? 'var(--cream)' : 'rgba(248,245,238,.75)';
      });
      const filter = btn.dataset.gallery;
      galleryItems.forEach(item => item.classList.toggle('is-hidden', filter !== 'all' && item.dataset.group !== filter));
    });
  });

  const lightbox = $('#lightbox');
  const lbImg = $('#lightboxImg');
  const lbCaption = $('#lightboxCaption');
  const lbSource = $('#lightboxSource');
  let lbIndex = 0;
  let lastFocused = null;
  const visibleGalleryItems = () => galleryItems.filter(i => !i.classList.contains('is-hidden'));

  const showLightbox = index => {
    const items = visibleGalleryItems();
    if (!items.length) return;
    lbIndex = (index + items.length) % items.length;
    const item = items[lbIndex];
    lbImg.src = item.dataset.src;
    lbImg.alt = item.dataset.caption || $('img', item).alt;
    lbCaption.textContent = item.dataset.caption || '';
    lbSource.textContent = item.dataset.source || '';
  };
  const openLightbox = item => {
    lastFocused = document.activeElement;
    showLightbox(visibleGalleryItems().indexOf(item));
    lightbox.classList.add('is-open');
    lightbox.setAttribute('aria-hidden', 'false');
    document.body.classList.add('menu-open');
    $('#lightboxClose').focus();
  };
  const closeLightbox = () => {
    lightbox.classList.remove('is-open');
    lightbox.setAttribute('aria-hidden', 'true');
    document.body.classList.remove('menu-open');
    if (lastFocused) lastFocused.focus();
  };
  galleryItems.forEach(item => item.addEventListener('click', () => openLightbox(item)));
  $('#lightboxClose').addEventListener('click', closeLightbox);
  $('#lightboxPrev').addEventListener('click', () => showLightbox(lbIndex - 1));
  $('#lightboxNext').addEventListener('click', () => showLightbox(lbIndex + 1));
  lightbox.addEventListener('click', e => { if (e.target === lightbox) closeLightbox(); });
  document.addEventListener('keydown', e => {
    if (!lightbox.classList.contains('is-open')) return;
    if (e.key === 'Escape') closeLightbox();
    if (e.key === 'ArrowLeft') showLightbox(lbIndex - 1);
    if (e.key === 'ArrowRight') showLightbox(lbIndex + 1);
  });

  /* ---------- Authentic customer reviews (public Google review excerpts) ---------- */
  const reviews = [
    {
      quote: 'Here’s my honest review : First things first — yes, the package at B2B Gym is slightly on the higher side compared to other gyms. You get a personalized workout and diet plan, and the best part — trainers are always around to guide you through every workout. ... A special shoutout to Rancho Sir — he has a completely different vibe! He’s not just experienced but also understands your workout plan in depth and guides you in the best possible way.',
      author: 'tauqir k.',
      meta: 'Public Google review · 7 months ago'
    },
    {
      quote: 'Owners Dhaval Sir and Ketki Mam are incredibly friendly and greet you with warm smiles every time you visit. The trainers, including Vaibhav Sir, Rancho Sir, Shivraj Sir, and the rest of the team, are all supportive, knowledgeable, and dedicated to making you feel comfortable.',
      author: 'Kedar H.',
      meta: 'Public Google review · 1 year ago'
    },
    {
      quote: 'B2B Gym in Aundh truly stands out for its personalized attention and genuine care for every member. Dhaval Sir runs the gym with great passion and professionalism, ensuring a motivating and welcoming environment. Ketaki Ma’am’s nutrition advice is practical, effective, and incredibly helpful for anyone serious about health and well-being.',
      author: 'Mohammed Faisal S.',
      meta: 'Public Google review · 8 months ago'
    },
    {
      quote: 'The gym is cleaned on a regular/daily basis by the staff, who use a vacuum cleaner and other cleaning equipment. ... In the gym, there are always TRAINERS (not personal trainers, but people who are very similar to them) who can assist you by keeping an eye on your movements and making the necessary corrections for each set.',
      author: 'Shaunak l.',
      meta: 'Public Google review · 4 years ago'
    },
    {
      quote: 'The owners, Dhawal and Ketaki, are always willing to offer the pearls of their considerable expertise on training and diet. In addition, Dhawal allocates a dedicated trainer to put you through the workout he has specially designed for you.',
      author: 'Prashant B.',
      meta: 'Public Google review'
    }
  ];
  let reviewIndex = 0;
  const rQuote = $('#reviewQuote');
  const rAuthor = $('#reviewAuthor');
  const rDots = $('#reviewDots');

  const renderReview = i => {
    reviewIndex = (i + reviews.length) % reviews.length;
    const r = reviews[reviewIndex];
    rQuote.textContent = r.quote;
    rAuthor.innerHTML = '';
    const strong = document.createElement('strong');
    strong.textContent = r.author;
    const dot = document.createElement('span');
    dot.className = 'dot';
    const meta = document.createElement('span');
    meta.textContent = r.meta;
    rAuthor.append(strong, dot, meta);
    $$('.review-dot', rDots).forEach((d, idx) => {
      d.classList.toggle('is-active', idx === reviewIndex);
      d.setAttribute('aria-selected', String(idx === reviewIndex));
    });
  };
  reviews.forEach((_, i) => {
    const dot = document.createElement('button');
    dot.type = 'button';
    dot.className = 'review-dot' + (i === 0 ? ' is-active' : '');
    dot.setAttribute('role', 'tab');
    dot.setAttribute('aria-label', `Show review ${i + 1} of ${reviews.length}`);
    dot.addEventListener('click', () => renderReview(i));
    rDots.appendChild(dot);
  });
  renderReview(0);
  $('#reviewPrev').addEventListener('click', () => renderReview(reviewIndex - 1));
  $('#reviewNext').addEventListener('click', () => renderReview(reviewIndex + 1));

  /* ---------- Enquiry type selector & CTA prefill ---------- */
  const eqTypeInput = $('#enquiryType');
  const typeButtons = $$('.type-btn[data-type]');
  const setEnquiryType = type => {
    typeButtons.forEach(b => b.classList.toggle('is-active', b.dataset.type === type));
    eqTypeInput.value = type;
  };
  typeButtons.forEach(b => b.addEventListener('click', () => setEnquiryType(b.dataset.type)));

  const selectIfExists = (selector, value) => {
    const el = $(selector);
    if (!el || !value) return;
    const match = Array.from(el.options).find(o => o.value.toLowerCase() === value.toLowerCase() || o.textContent.toLowerCase() === value.toLowerCase());
    if (match) el.value = match.value;
  };

  $$('[data-enquiry-type]').forEach(trigger => {
    trigger.addEventListener('click', () => {
      setEnquiryType(trigger.dataset.enquiryType);
      if (trigger.dataset.program) selectIfExists('#eqProgram', trigger.dataset.program);
    });
  });
  $$('.program-enquire[data-program]').forEach(btn => {
    btn.addEventListener('click', () => {
      setEnquiryType('Membership');
      selectIfExists('#eqProgram', btn.dataset.program);
      $('#enquiry').scrollIntoView({ behavior: prefersReduced ? 'auto' : 'smooth' });
      setTimeout(() => $('#eqName').focus({ preventScroll: true }), 550);
    });
  });

  /* ---------- Form validation + submission ---------- */
  const cleanPhone = v => (v || '').replace(/\D/g, '').replace(/^91(?=\d{10}$)/, '');
  const isValidPhone = v => /^[6-9]\d{9}$/.test(cleanPhone(v));
  const isValidEmail = v => !v || /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.trim());

  const setFieldError = (input, invalid) => {
    const field = input.closest('.field');
    if (field) field.classList.toggle('has-error', invalid);
    input.setAttribute('aria-invalid', String(invalid));
  };

  const validateForm = (form, rules) => {
    let valid = true;
    let firstInvalid = null;
    Object.entries(rules).forEach(([name, check]) => {
      const input = form.elements[name];
      if (!input) return;
      const invalid = !check(input.value);
      setFieldError(input, invalid);
      if (invalid) { valid = false; if (!firstInvalid) firstInvalid = input; }
    });
    if (firstInvalid) firstInvalid.focus();
    return valid;
  };

  const saveEnquiryLocally = (kind, data) => {
    try {
      const key = 'b2bgym_enquiries';
      const all = JSON.parse(localStorage.getItem(key) || '[]');
      all.push({ kind, ...data, submittedAt: new Date().toISOString() });
      localStorage.setItem(key, JSON.stringify(all.slice(-50)));
    } catch (_) { /* storage unavailable */ }
  };

  const postEnquiry = async (kind, data) => {
    // Works when served by the included Node server; fails silently in static/file previews.
    if (!/^https?:$/.test(location.protocol)) return false; // file:// preview uses local storage + WhatsApp
    try {
      const res = await fetch('/api/enquiry', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ kind, ...data })
      });
      return res.ok;
    } catch (_) { return false; }
  };

  const buildWhatsAppUrl = lines => WHATSAPP_BASE + encodeURIComponent(lines.join('\n'));

  const showSuccess = (statusEl, name, whatsappUrl) => {
    statusEl.innerHTML = '';
    const strong = document.createElement('strong');
    strong.textContent = `Thank you, ${name}. Your enquiry has been recorded.`;
    const p = document.createElement('div');
    p.textContent = 'Our team will contact you shortly. For an immediate response, you can also send these details on WhatsApp: ';
    const a = document.createElement('a');
    a.href = whatsappUrl;
    a.target = '_blank';
    a.rel = 'noopener noreferrer';
    a.textContent = 'Continue on WhatsApp →';
    p.appendChild(a);
    statusEl.append(strong, p);
    statusEl.classList.add('is-visible');
  };

  const enquiryForm = $('#enquiryForm');
  const enquiryStatus = $('#enquiryStatus');
  enquiryForm.addEventListener('submit', async e => {
    e.preventDefault();
    const ok = validateForm(enquiryForm, {
      fullName: v => v.trim().length >= 2,
      mobile: isValidPhone,
      email: isValidEmail
    });
    if (!ok) return;
    const fd = new FormData(enquiryForm);
    const data = Object.fromEntries(fd.entries());
    data.mobile = cleanPhone(data.mobile);
    data.enquiryType = eqTypeInput.value;
    saveEnquiryLocally('membership', data);
    const submitBtn = $('button[type="submit"]', enquiryForm);
    submitBtn.disabled = true;
    await postEnquiry('membership', data);
    submitBtn.disabled = false;
    const wa = buildWhatsAppUrl([
      'Hello B2B Gym, I would like to submit a fitness enquiry.',
      `Name: ${data.fullName}`,
      `Mobile: +91 ${data.mobile}`,
      data.email ? `Email: ${data.email}` : null,
      `Enquiry type: ${data.enquiryType}`,
      data.fitnessGoal ? `Fitness goal: ${data.fitnessGoal}` : null,
      data.program ? `Interested program: ${data.program}` : null,
      data.preferredTime ? `Preferred training time: ${data.preferredTime}` : null,
      data.message ? `Message: ${data.message}` : null
    ].filter(Boolean));
    showSuccess(enquiryStatus, data.fullName.trim().split(' ')[0], wa);
    enquiryForm.reset();
    setEnquiryType('Membership');
    enquiryStatus.scrollIntoView({ behavior: prefersReduced ? 'auto' : 'smooth', block: 'nearest' });
  });

  const contactForm = $('#contactForm');
  const contactStatus = $('#contactStatus');
  contactForm.addEventListener('submit', async e => {
    e.preventDefault();
    const ok = validateForm(contactForm, {
      fullName: v => v.trim().length >= 2,
      mobile: isValidPhone,
      email: isValidEmail,
      message: v => v.trim().length >= 5
    });
    if (!ok) return;
    const fd = new FormData(contactForm);
    const data = Object.fromEntries(fd.entries());
    data.mobile = cleanPhone(data.mobile);
    saveEnquiryLocally('contact', data);
    const submitBtn = $('button[type="submit"]', contactForm);
    submitBtn.disabled = true;
    await postEnquiry('contact', data);
    submitBtn.disabled = false;
    const wa = buildWhatsAppUrl([
      'Hello B2B Gym, I have a quick question.',
      `Name: ${data.fullName}`,
      `Mobile: +91 ${data.mobile}`,
      data.email ? `Email: ${data.email}` : null,
      `Message: ${data.message}`
    ].filter(Boolean));
    showSuccess(contactStatus, data.fullName.trim().split(' ')[0], wa);
    contactForm.reset();
  });

  // Clear validation state as the user corrects a field
  $$('input, textarea, select').forEach(el => {
    el.addEventListener('input', () => setFieldError(el, false));
  });

  /* ---------- Lazy Google Maps embed ---------- */
  $('#loadMap').addEventListener('click', function () {
    const frame = $('#mapFrame');
    const iframe = document.createElement('iframe');
    iframe.title = 'Google Map showing B2B Gym, Astral Court, Aundh, Pune';
    iframe.loading = 'lazy';
    iframe.referrerPolicy = 'no-referrer-when-downgrade';
    iframe.allowFullscreen = true;
    iframe.src = 'https://www.google.com/maps?q=B2B%20Gym%2C%202nd%20Floor%2C%20B-Wing%2C%20Astral%20Court%2C%20Aundh%2C%20Pune%20411067&output=embed';
    frame.innerHTML = '';
    frame.appendChild(iframe);
    const link = document.createElement('a');
    link.href = 'https://www.google.com/maps/search/?api=1&query=B2B+Gym+Best+Gym+In+Aundh+Pune';
    link.target = '_blank';
    link.rel = 'noopener noreferrer';
    link.textContent = 'Open in Google Maps ↗';
    link.style.cssText = 'position:absolute;right:10px;bottom:10px;background:var(--cream);padding:8px 12px;font-size:11px;font-weight:700;color:var(--forest-900);box-shadow:0 4px 14px rgba(0,0,0,.15)';
    frame.appendChild(link);
  });
})();
