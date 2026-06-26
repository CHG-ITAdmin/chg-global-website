document.addEventListener('DOMContentLoaded', () => {
  // Load editable content from content.json
  loadContent();

  // Header scroll behavior
  const header = document.querySelector('.header');
  const mobileToggle = document.querySelector('.mobile-menu-toggle');
  const nav = document.querySelector('.nav');

  if (header) {
    window.addEventListener('scroll', () => {
      if (window.scrollY > 60) {
        header.classList.add('scrolled');
      } else {
        header.classList.remove('scrolled');
      }
    });
  }

  // Mobile menu
  if (mobileToggle && nav) {
    mobileToggle.addEventListener('click', () => {
      nav.classList.toggle('open');
      const isOpen = nav.classList.contains('open');
      mobileToggle.setAttribute('aria-expanded', isOpen);
    });

    document.querySelectorAll('.nav-link').forEach(link => {
      link.addEventListener('click', () => {
        nav.classList.remove('open');
        mobileToggle.setAttribute('aria-expanded', 'false');
      });
    });
  }

  // Scroll reveal
  const revealElements = document.querySelectorAll('.reveal');

  const revealObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
        revealObserver.unobserve(entry.target);
      }
    });
  }, {
    threshold: 0.12,
    rootMargin: '0px 0px -40px 0px'
  });

  revealElements.forEach(el => revealObserver.observe(el));

  // Newsletter form handler
  const newsletterForm = document.querySelector('.newsletter-form');
  if (newsletterForm) {
    newsletterForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const input = newsletterForm.querySelector('input');
      if (input && input.value) {
        alert('Thank you for subscribing! We’ll keep you updated.');
        input.value = '';
      }
    });
  }

  // Contact form handler
  const contactForm = document.querySelector('.contact-form form');
  if (contactForm) {
    contactForm.addEventListener('submit', (e) => {
      e.preventDefault();
      alert('Thank you for reaching out. Our team will get back to you soon.');
      contactForm.reset();
    });
  }

  // Career apply buttons
  document.querySelectorAll('.career-item .btn').forEach(btn => {
    btn.addEventListener('click', (e) => {
      e.preventDefault();
      const title = btn.closest('.career-item').querySelector('h4').textContent;
      alert(`Application for "${title}" would open a job application form or email client.`);
    });
  });

  // Register service worker for PWA support
  if ('serviceWorker' in navigator) {
    const scriptPath = document.currentScript ? document.currentScript.src : '';
    const basePath = scriptPath.substring(0, scriptPath.lastIndexOf('/') + 1);
    navigator.serviceWorker.register(basePath + 'sw.js').catch((err) => {
      console.log('Service worker registration failed:', err);
    });
  }
});

// Content loading from content.json
async function loadContent() {
  try {
    const response = await fetch('content.json');
    if (!response.ok) return;
    const content = await response.json();

    // Apply simple data-content attributes
    document.querySelectorAll('[data-content]').forEach(el => {
      const key = el.dataset.content;
      const value = getNestedValue(content, key);
      if (value !== undefined) {
        if (el.tagName === 'IMG') {
          el.src = value;
          el.removeAttribute('srcset');
        } else if (el.tagName === 'A') {
          el.href = value;
        } else {
          // Use innerHTML so administrators can include simple formatting (e.g., <em>)
          el.innerHTML = value;
        }
      }
    });

    // Apply background images
    document.querySelectorAll('[data-content-bg]').forEach(el => {
      const key = el.dataset.contentBg;
      const value = getNestedValue(content, key);
      if (value) {
        el.style.backgroundImage = `url('${value}')`;
      }
    });

    // Apply site logo
    if (content.site?.logo) {
      document.querySelectorAll('.logo img').forEach(img => {
        img.src = content.site.logo;
      });
    }

    // Render structured sections
    renderNavigation(content.navigation);
    renderStats(content.home?.stats);
    renderBrandBar(content.brands);
    renderBrandsGrid(content.brands);
    renderSpotlight(content.home?.spotlight);
    renderSocialLinks(content.social);
    renderFooter(content.footer);
    renderCompanyPage(content.company);
    renderBrandsPage(content.brandsPage);
    renderBrandSubpage(content.brandSubpage);
    renderCareersPage(content.careers);
    renderContactPage(content.contact);
    applyContactDetails(content.contact);
  } catch (err) {
    console.log('Content load failed (expected if running locally):', err);
  }
}

function getNestedValue(obj, path) {
  return path.split('.').reduce((acc, part) => acc && acc[part], obj);
}

function renderNavigation(navigation) {
  if (!navigation || !Array.isArray(navigation)) return;
  const nav = document.querySelector('.nav');
  if (!nav) return;
  const currentPath = window.location.pathname.split('/').pop() || 'index.html';
  nav.innerHTML = navigation.map(item => {
    const isActive = (item.url === currentPath) ||
      (currentPath === '' && item.url === 'index.html');
    return `<a href="${item.url}" class="nav-link${isActive ? ' active' : ''}">${item.label}</a>`;
  }).join('');
}

function renderStats(stats) {
  if (!stats || !Array.isArray(stats)) return;
  const grid = document.querySelector('.stats-grid');
  if (!grid) return;
  grid.innerHTML = stats.map(stat => `
    <div class="stat-item reveal visible">
      <div class="stat-number">${stat.value}</div>
      <div class="stat-label">${stat.label}</div>
    </div>
  `).join('');
}

function renderBrandBar(brands) {
  if (!brands || !Array.isArray(brands)) return;
  const grid = document.querySelector('.brand-grid');
  if (!grid) return;
  grid.innerHTML = brands.map(brand => `
    <a href="${brand.url || '#'}" class="brand-card">
      <div class="brand-card-logo" style="background-image: url('${brand.image}'); background-size: cover; background-position: center; color: transparent;">${brand.name.charAt(0)}</div>
      <div class="brand-card-name">${brand.name}</div>
      <div class="brand-card-tag">${brand.tag}</div>
    </a>
  `).join('');
}

function renderBrandsGrid(brands) {
  if (!brands || !Array.isArray(brands)) return;
  const grid = document.querySelector('.brands-grid');
  if (!grid) return;
  grid.innerHTML = brands.map(brand => `
    <a href="${brand.url || '#'}" class="brand-tile reveal visible">
      <img src="${brand.image}" alt="${brand.name}">
      <div class="brand-tile-info">
        <h4>${brand.name}</h4>
        <p>${brand.tag}</p>
      </div>
    </a>
  `).join('');
}

function renderSpotlight(articles) {
  if (!articles || !Array.isArray(articles)) return;
  const grid = document.querySelector('.spotlight-grid');
  if (!grid) return;
  grid.innerHTML = articles.map(article => `
    <article class="spotlight-card reveal visible">
      <img src="${article.image}" alt="${article.title}">
      <div class="spotlight-content">
        <span class="spotlight-tag">${article.tag}</span>
        <h3 class="spotlight-title">${article.title}</h3>
        <p class="spotlight-excerpt">${article.excerpt}</p>
      </div>
    </article>
  `).join('');
}

function renderSocialLinks(socials) {
  if (!socials || !Array.isArray(socials)) return;
  document.querySelectorAll('.socials').forEach(container => {
    container.innerHTML = socials.map(s => `
      <a href="${s.url}" aria-label="${s.name}">${s.label}</a>
    `).join('');
  });
}

function renderFooter(footer) {
  if (!footer) return;
  const desc = document.querySelector('.footer-brand p');
  if (desc && footer.description) desc.textContent = footer.description;
  const copyright = document.querySelector('.footer-bottom p:first-child');
  if (copyright && footer.copyright) copyright.textContent = footer.copyright;
}

function renderCompanyPage(company) {
  if (!company) return;
  renderValueCards(company.values);
}

function renderValueCards(values) {
  if (!values || !Array.isArray(values)) return;
  const grid = document.querySelector('[data-render="values"]');
  if (!grid) return;
  grid.innerHTML = values.map(value => `
    <div class="value-card reveal">
      <h4>${value.title}</h4>
      <p>${value.description}</p>
    </div>
  `).join('');
}

function renderBrandsPage(brandsPage) {
  if (!brandsPage) return;
  renderPartnerPoints(brandsPage.partnerPoints);
}

function renderPartnerPoints(points) {
  if (!points || !Array.isArray(points)) return;
  const list = document.querySelector('.partner-points');
  if (!list) return;
  list.innerHTML = points.map(point => `
    <li style="margin-bottom: 12px; padding-left: 28px; position: relative;"><span style="position: absolute; left: 0; color: var(--accent);">&#10003;</span>${point}</li>
  `).join('');
}

function renderBrandSubpage(brand) {
  if (!brand) return;
  renderProductGrid(brand.products);
}

function renderProductGrid(products) {
  if (!products || !Array.isArray(products)) return;
  const grid = document.querySelector('.product-grid');
  if (!grid) return;
  grid.innerHTML = products.map(product => `
    <div class="product-card reveal">
      <img src="${product.image}" alt="${product.name}">
      <div class="product-info">
        <h4>${product.name}</h4>
        <p>${product.category}</p>
      </div>
    </div>
  `).join('');
}

function renderCareersPage(careers) {
  if (!careers) return;
  renderCareerList(careers.openings);
  renderBenefitCards(careers.benefits);
}

function renderCareerList(openings) {
  if (!openings || !Array.isArray(openings)) return;
  const list = document.querySelector('.careers-list');
  if (!list) return;
  list.innerHTML = openings.map(job => `
    <div class="career-item reveal">
      <div class="career-meta">
        <h4>${job.title}</h4>
        <p>${job.location} &middot; ${job.type}</p>
      </div>
      <a href="#" class="btn btn-primary">Apply Now</a>
    </div>
  `).join('');
}

function renderBenefitCards(benefits) {
  if (!benefits || !Array.isArray(benefits)) return;
  const grid = document.querySelector('[data-render="benefits"]');
  if (!grid) return;
  grid.innerHTML = benefits.map(benefit => `
    <div class="value-card reveal">
      <h4>${benefit.title}</h4>
      <p>${benefit.description}</p>
    </div>
  `).join('');
}

function renderContactPage(contact) {
  if (!contact) return;
  // Contact page uses data-content and data-contact attributes primarily.
  // This function is a hook for any future custom contact rendering.
}

function applyContactDetails(contact) {
  if (!contact) return;
  const mappings = {
    'contact-company': contact.companyName,
    'contact-address': contact.address,
    'contact-phone': contact.phone,
    'contact-email': contact.email,
    'contact-hours': contact.hours
  };

  Object.entries(mappings).forEach(([key, value]) => {
    document.querySelectorAll(`[data-contact="${key}"]`).forEach(el => {
      if (el.tagName === 'A' && key === 'contact-email') {
        el.href = `mailto:${value}`;
        el.textContent = value;
      } else {
        el.textContent = value;
      }
    });
  });
}
