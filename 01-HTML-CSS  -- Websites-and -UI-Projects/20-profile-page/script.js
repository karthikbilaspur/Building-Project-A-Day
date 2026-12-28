(() => {
  'use strict';

  const $ = (selector) => document.querySelector(selector);
  const $$ = (selector) =>
    [...document.querySelectorAll(selector)];

  const reducedMotion = window.matchMedia(
    '(prefers-reduced-motion: reduce)'
  ).matches;

  // Projects: edit this list, cards render themselves.
  // TODO: replace each link with the real category path,
  // e.g. '../../04-Games/79-snake/'
  const projects = [
    {
      emoji: '⏳',
      title: 'Countdown Timer',
      category: 'tool',
      tech: 'JS · localStorage',
      desc: 'Customizable deadline timer with presets, share links and dark mode.',
      link: '../../'
    },
    {
      emoji: '🎮',
      title: 'Tic Tac Toe',
      category: 'game',
      tech: 'JS · AI',
      desc: 'Play against the computer with accessibility and educational modes.',
      link: '../../'
    },
    {
      emoji: '🐍',
      title: 'Snake Game',
      category: 'game',
      tech: 'Canvas · JS',
      desc: 'Classic snake with score tracking and increasing speed.',
      link: '../../'
    },
    {
      emoji: '🧮',
      title: 'Scientific Calculator',
      category: 'tool',
      tech: 'JS · Math',
      desc: 'Graphing, matrix, statistics and unit conversion in one app.',
      link: '../../'
    },
    {
      emoji: '🌦',
      title: 'Weather App',
      category: 'web',
      tech: 'API · JS',
      desc: 'Live weather, forecast and air-quality dashboard.',
      link: '../../'
    },
    {
      emoji: '🛒',
      title: 'E-commerce Website',
      category: 'web',
      tech: 'HTML · CSS · JS',
      desc: 'Product grid, cart and checkout flow.',
      link: '../../'
    }
  ];

  function renderProjects(filter = 'all') {
    const grid = $('#project-grid');
    grid.replaceChildren();

    projects
      .filter(
        (project) =>
          filter === 'all' || project.category === filter
      )
      .forEach((project) => {
        const card = document.createElement('article');
        card.className = 'card';

        const emoji = document.createElement('div');
        emoji.className = 'emoji';
        emoji.textContent = project.emoji;

        const heading = document.createElement('h3');
        heading.textContent = project.title;

        const desc = document.createElement('p');
        desc.textContent = project.desc;

        const tech = document.createElement('p');
        tech.className = 'tech';
        tech.textContent = project.tech;

        const link = document.createElement('a');
        link.className = 'button';
        link.href = project.link;
        link.textContent = 'View Project';

        card.append(emoji, heading, desc, tech, link);
        grid.append(card);
      });
  }

  renderProjects();

  $$('.filter').forEach((button) => {
    button.addEventListener('click', () => {
      $$('.filter').forEach((item) => {
        item.classList.remove('active');
        item.setAttribute('aria-pressed', 'false');
      });

      button.classList.add('active');
      button.setAttribute('aria-pressed', 'true');
      renderProjects(button.dataset.filter);
    });
  });

  // Typing effect
  const roles = [
    'websites.',
    'Python tools.',
    'computer-vision apps.',
    'games.',
    'cool UIs.'
  ];

  if (reducedMotion) {
    $('#typed').textContent = roles[0];
  } else {
    let roleIndex = 0;
    let charIndex = 0;
    let deleting = false;

    const typeRole = () => {
      const word = roles[roleIndex];
      charIndex += deleting ? -1 : 1;
      $('#typed').textContent = word.slice(0, charIndex);

      let delay = deleting ? 45 : 95;

      if (!deleting && charIndex === word.length) {
        delay = 1600;
        deleting = true;
      } else if (deleting && charIndex === 0) {
        deleting = false;
        roleIndex = (roleIndex + 1) % roles.length;
        delay = 350;
      }

      setTimeout(typeRole, delay);
    };

    typeRole();
  }

  $('#learn-more').addEventListener('click', () => {
    $('#about').scrollIntoView({
      behavior: reducedMotion ? 'auto' : 'smooth'
    });
  });

  // Mobile menu
  const menuToggle = $('#menu-toggle');
  const navLinks = $('#nav-links');

  menuToggle.addEventListener('click', () => {
    const open = navLinks.classList.toggle('open');
    menuToggle.setAttribute('aria-expanded', String(open));
  });

  $$('#nav-links a').forEach((link) => {
    link.addEventListener('click', () => {
      navLinks.classList.remove('open');
      menuToggle.setAttribute('aria-expanded', 'false');
    });
  });

  // Dark mode: saved choice, otherwise system preference
  function setTheme(dark) {
    document.body.classList.toggle('dark-mode', dark);
    $('#theme-toggle').textContent = dark ? '🌙' : '💡';
  }

  let savedTheme = null;
  try {
    savedTheme = localStorage.getItem('darkMode');
  } catch {}

  setTheme(
    savedTheme === 'true' ||
      (savedTheme === null &&
        window.matchMedia('(prefers-color-scheme: dark)').matches)
  );

  $('#theme-toggle').addEventListener('click', () => {
    const dark =
      !document.body.classList.contains('dark-mode');

    try {
      localStorage.setItem('darkMode', String(dark));
    } catch {}

    setTheme(dark);
  });

  // Active nav link
  const sectionObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;

        $$('#nav-links a').forEach((link) => {
          link.classList.toggle(
            'active',
            link.getAttribute('href') === `#${entry.target.id}`
          );
        });
      });
    },
    { rootMargin: '-40% 0px -55% 0px' }
  );

  $$('main section').forEach((section) =>
    sectionObserver.observe(section)
  );

  // Scroll progress
  window.addEventListener(
    'scroll',
    () => {
      const max =
        document.documentElement.scrollHeight -
        window.innerHeight;

      $('#scroll-progress').style.width =
        max > 0 ? `${(window.scrollY / max) * 100}%` : '0';
    },
    { passive: true }
  );

  // Reveal on scroll + skill bars
  const revealObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;

        entry.target.classList.add('visible');

        entry.target
          .querySelectorAll('.bar div')
          .forEach((bar) => {
            bar.style.width = `${bar.dataset.level}%`;
          });

        revealObserver.unobserve(entry.target);
      });
    },
    { threshold: 0.15 }
  );

  $$('.reveal').forEach((element) =>
    revealObserver.observe(element)
  );

  // Animated counters
  $$('[data-count]').forEach((element) => {
    const target = Number(element.dataset.count);

    if (reducedMotion) {
      element.textContent = `${target}+`;
      return;
    }

    let current = 0;
    const step = Math.max(1, Math.ceil(target / 60));

    const timer = setInterval(() => {
      current = Math.min(target, current + step);
      element.textContent = `${current}+`;
      if (current === target) clearInterval(timer);
    }, 25);
  });

  // Contact form: validates, then opens the mail client
  // TODO: replace your@email.com with your real email
  $('#contact-form').addEventListener('submit', (event) => {
    event.preventDefault();

    const name = $('#name').value.trim();
    const email = $('#email').value.trim();
    const message = $('#message').value.trim();
    const status = $('#form-status');

    if (!name || !message) {
      status.textContent =
        '⚠ Please fill in your name and message.';
      status.style.color = '#dc3545';
      return;
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      status.textContent =
        '⚠ Please enter a valid email address.';
      status.style.color = '#dc3545';
      return;
    }

    const subject = encodeURIComponent(
      `Portfolio message from ${name}`
    );
    const body = encodeURIComponent(
      `${message}\n\n— ${name} (${email})`
    );

    window.location.href =
      `mailto:your@email.com?subject=${subject}&body=${body}`;

    status.textContent = '✅ Opening your mail app...';
    status.style.color = '#28a745';
    event.target.reset();
  });
})();