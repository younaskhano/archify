// Archify interactions

const q = (sel, ctx=document) => ctx.querySelector(sel);
const qa = (sel, ctx=document) => Array.from(ctx.querySelectorAll(sel));

function setupNav() {
  const menuToggle = q('.menu-toggle');
  const navLinks = q('.nav-links');
  if (!menuToggle || !navLinks) return;

  menuToggle.addEventListener('click', () => navLinks.classList.toggle('open'));

  const isMobile = () => window.matchMedia('(max-width: 960px)').matches;
  qa('.nav-links a, .nav-links .btn').forEach(l =>
    l.addEventListener('click', () => navLinks.classList.remove('open'))
  );
}

function stickyHeader() {
  const header = q('header');
  if (!header) return;
  window.addEventListener('scroll', () => {
    header.style.boxShadow = window.scrollY > 30 ? '0 12px 30px rgba(0,0,0,0.35)' : 'none';
  });
}

function revealOnScroll() {
  const items = qa('.fade-in');
  if (!items.length) return;
  const obs = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
        obs.unobserve(entry.target);
      }
    });
  }, { threshold: 0.15 });
  items.forEach(el => obs.observe(el));
}

function showToast(message) {
  let toast = q('.toast');
  if (!toast) {
    toast = document.createElement('div');
    toast.className = 'toast';
    document.body.appendChild(toast);
  }
  toast.textContent = message;
  toast.classList.add('show');
  setTimeout(() => toast.classList.remove('show'), 3200);
}

function validateForm(form) {
  let valid = true;
  qa('[data-error]', form).forEach(e => e.style.display = 'none');
  qa('input[required], textarea[required], select[required]', form).forEach(input => {
    if (!input.value.trim()) {
      valid = false;
      const error = q(`[data-error="${input.name}"]`, form);
      if (error) error.style.display = 'block';
    }
    if (input.type === 'email') {
      const re = /[^@\s]+@[^@\s]+\.[^@\s]+/;
      if (!re.test(input.value.trim())) {
        valid = false;
        const error = q(`[data-error="${input.name}"]`, form);
        if (error) error.style.display = 'block';
      }
    }
  });
  return valid;
}

function attachFormValidation() {
  qa('form[data-validate]').forEach(form => {
    form.addEventListener('submit', e => {
      e.preventDefault();
      const ok = validateForm(form);
      if (ok && !form.dataset.redirect) {
        showToast('Submitted successfully — our team will respond shortly.');
        form.reset();
      }
    });
  });
}

function redirectForms() {
  qa('form[data-redirect]').forEach(form => {
    form.addEventListener('submit', e => {
      e.preventDefault();
      if (!validateForm(form)) return;
      const to = form.dataset.redirect;
      const auth = form.dataset.auth;
      if (auth === 'client') localStorage.setItem('archifyUser', 'true');
      if (auth === 'admin') localStorage.setItem('archifyAdmin', 'true');
      showToast('Success — redirecting...');
      if (to) setTimeout(() => window.location.href = to, 500);
    });
  });
}

function packageSelection() {
  qa('.package-card').forEach(card => {
    card.addEventListener('click', () => {
      qa('.package-card').forEach(c => c.classList.remove('active'));
      card.classList.add('active');
      const plan = card.dataset.plan;
      const planInput = q('#selected-plan');
      if (planInput) planInput.value = plan;
      showToast(`${plan} package selected`);
    });
  });
}

function hookCheckout() {
  const checkoutForm = q('#checkout-form');
  if (!checkoutForm) return;
  checkoutForm.addEventListener('submit', e => {
    e.preventDefault();
    if (!validateForm(checkoutForm)) return;
    showToast('Checkout complete. You will receive a confirmation email.');
    checkoutForm.reset();
  });
}

function progressBars() {
  qa('[data-progress]').forEach(el => {
    const value = el.dataset.progress;
    el.style.setProperty('--h', value + '%');
  });
}

function highlightNav() {
  const page = document.body.dataset.page;
  if (!page) return;
  qa('[data-nav]').forEach(link => {
    if (link.dataset.nav === page) {
      link.classList.add('active');
    }
  });
  qa('[data-client-nav]').forEach(link => {
    if (link.dataset.clientNav === page) link.classList.add('active');
  });
  qa('[data-admin-nav]').forEach(link => {
    if (link.dataset.adminNav === page) link.classList.add('active');
  });
}

function guardAccess() {
  const page = document.body.dataset.page;
  if (!page) return;
  const clientPages = ['dashboard','tracking','payments','messages','profile'];
  const adminPages = ['admin'];
  const isClient = !!localStorage.getItem('archifyUser');
  const isAdmin = !!localStorage.getItem('archifyAdmin');
  if (clientPages.includes(page) && !isClient) {
    window.location.replace('login.html');
  }
  if (adminPages.includes(page) && !isAdmin) {
    window.location.replace('admin-login.html');
  }
}

function init() {
  setupNav();
  highlightNav();
  guardAccess();
  stickyHeader();
  revealOnScroll();
  attachFormValidation();
  redirectForms();
  packageSelection();
  hookCheckout();
  progressBars();
}

document.addEventListener('DOMContentLoaded', init);
