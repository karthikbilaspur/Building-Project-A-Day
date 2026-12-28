(() => {
  'use strict';

  const $ = (id) => document.getElementById(id);

  const DEMO_DATA = {
    stats: [
      { value: '100', label: 'Websites Goal' },
      { value: '24+', label: 'Projects Upgraded' },
      { value: '5', label: 'Tabs On This Page' },
      { value: '0', label: 'Frameworks Used' }
    ],
    projects: [
      {
        day: 98,
        emoji: '🐍',
        name: 'Retro Snake',
        category: 'Game',
        desc: 'Levels, power-ups and golden apples on canvas.'
      },
      {
        day: 99,
        emoji: '🔊',
        name: 'Super Soundboard',
        category: 'Tool',
        desc: '24 synthesized sounds, recording, favorites.'
      },
      {
        day: 100,
        emoji: '🔐',
        name: 'Secure Auth Portal',
        category: 'Tool',
        desc: 'Hashed passwords and real expiring 2FA.'
      },
      {
        day: 101,
        emoji: '◆',
        name: 'Splitscreen Landing',
        category: 'UI',
        desc: 'Hover-expanding split with signup modal.'
      },
      {
        day: 102,
        emoji: '🧮',
        name: 'Scientific Calculator',
        category: 'Tool',
        desc: 'History, memory and degree/radian modes.'
      },
      {
        day: 103,
        emoji: '✊',
        name: 'Rock Paper Scissors Lizard Spock',
        category: 'Game',
        desc: 'Five-weapon RPS with win streaks.'
      },
      {
        day: 104,
        emoji: '🧠',
        name: 'Simon Says',
        category: 'Game',
        desc: 'Memory sequence game with tones.'
      },
      {
        day: 105,
        emoji: '📌',
        name: 'Sticky Navigation',
        category: 'UI',
        desc: 'Scrollspy, dropdown and mobile menu.'
      },
      {
        day: 106,
        emoji: '🗂',
        name: 'Tabbed Demo',
        category: 'UI',
        desc: 'This page. Tabs all the way down.'
      }
    ],
    skills: [
      { name: '🌐 HTML & CSS', level: 90 },
      { name: '⚡ JavaScript', level: 85 },
      { name: '🐍 Python', level: 80 },
      { name: '👁 OpenCV / YOLO', level: 65 },
      { name: '☕ Java', level: 60 }
    ],
    timeline: [
      {
        when: 'Day 1',
        title: 'Challenge begins',
        text: 'First website shipped. The repo gets its nav.js previous/next system.'
      },
      {
        when: 'Day 50',
        title: 'Halfway there',
        text: 'Games, calculators and generators — vanilla JS only, still no frameworks.'
      },
      {
        when: 'Day 92',
        title: 'The big renumber',
        text: 'Flattened the zenith-projects folder and renumbered everything 92–133.'
      },
      {
        when: 'Day 100',
        title: 'Upgrade pass begins',
        text: 'Going back through old projects: fixing crashes, adding features, dark mode everywhere.'
      },
      {
        when: 'Today',
        title: 'Tabbed Demo',
        text: 'Accessible tabs with keyboard support and hash deep-linking.'
      }
    ],
    faq: [
      {
        q: 'How do the tabs work?',
        a: 'Each tab is a real button with role="tab". Clicking, arrow keys, Home/End, or changing the URL hash all switch panels, and the sliding underline follows the active tab.'
      },
      {
        q: 'Can I link directly to a tab?',
        a: 'Yes — add #projects, #skills, #timeline or #faq to the URL. The page opens on that tab, and switching tabs updates the hash without scrolling.'
      },
      {
        q: 'Where does the data come from?',
        a: 'A single DEMO_DATA object in script.js. Projects, skills, timeline and FAQ are all rendered from it, so editing the data updates the page.'
      },
      {
        q: 'Is it keyboard accessible?',
        a: 'Yes. Tab into the tab list once, then use ← → to move, Home/End to jump to the ends. Only the active tab is in the tab order (roving tabindex).'
      },
      {
        q: 'Why no framework?',
        a: 'The whole 100-day challenge is vanilla HTML, CSS and JavaScript. Tabs like these are ~80 lines without React.'
      }
    ]
  };

  $('stat-grid').innerHTML = DEMO_DATA.stats
    .map(
      (stat) => `
        <div class="stat-card">
          <strong>${stat.value}</strong>
          <span>${stat.label}</span>
        </div>
      `
    )
    .join('');

  $('skills-list').innerHTML = DEMO_DATA.skills
    .map(
      (skill) => `
        <div class="skill">
          <div class="skill-head">
            <span>${skill.name}</span>
            <span>${skill.level}%</span>
          </div>
          <div
            class="skill-bar"
            role="progressbar"
            aria-label="${skill.name}"
            aria-valuenow="${skill.level}"
            aria-valuemin="0"
            aria-valuemax="100"
          >
            <div
              class="skill-fill"
              data-level="${skill.level}"
            ></div>
          </div>
        </div>
      `
    )
    .join('');

  $('timeline-list').innerHTML = DEMO_DATA.timeline
    .map(
      (item) => `
        <li>
          <span class="dot"></span>
          <span class="when">${item.when}</span>
          <h3>${item.title}</h3>
          <p>${item.text}</p>
        </li>
      `
    )
    .join('');

  $('faq-list').innerHTML = DEMO_DATA.faq
    .map(
      (item, index) => `
        <div class="faq-item">
          <button
            class="faq-question"
            type="button"
            aria-expanded="false"
            aria-controls="faq-answer-${index}"
          >
            ${item.q}
            <span class="chevron" aria-hidden="true">▾</span>
          </button>
          <div
            class="faq-answer"
            id="faq-answer-${index}"
          >
            <p>${item.a}</p>
          </div>
        </div>
      `
    )
    .join('');

  $('projects-badge').textContent =
    DEMO_DATA.projects.length;
  $('faq-badge').textContent = DEMO_DATA.faq.length;

  document.querySelectorAll('.faq-item').forEach((item) => {
    const button = item.querySelector('.faq-question');
    const answer = item.querySelector('.faq-answer');

    button.addEventListener('click', () => {
      const wasOpen = item.classList.contains('open');

      document
        .querySelectorAll('.faq-item.open')
        .forEach((openItem) => {
          openItem.classList.remove('open');
          openItem.querySelector(
            '.faq-answer'
          ).style.maxHeight = '0';
          openItem
            .querySelector('.faq-question')
            .setAttribute('aria-expanded', 'false');
        });

      if (!wasOpen) {
        item.classList.add('open');
        answer.style.maxHeight =
          `${answer.scrollHeight}px`;
        button.setAttribute('aria-expanded', 'true');
      }
    });
  });

  const categories = [
    ...new Set(
      DEMO_DATA.projects.map((project) => project.category)
    )
  ];

  $('project-filter').innerHTML =
    '<option value="all">All categories</option>' +
    categories
      .map(
        (category) =>
          `<option value="${category}">${category}</option>`
      )
      .join('');

  function renderProjects() {
    const query = $('project-search')
      .value.trim()
      .toLowerCase();
    const category = $('project-filter').value;
    const sort = $('project-sort').value;

    const list = DEMO_DATA.projects.filter(
      (project) =>
        (category === 'all' ||
          project.category === category) &&
        (project.name.toLowerCase().includes(query) ||
          project.desc.toLowerCase().includes(query))
    );

    if (sort === 'day-desc') {
      list.sort((a, b) => b.day - a.day);
    }
    if (sort === 'day-asc') {
      list.sort((a, b) => a.day - b.day);
    }
    if (sort === 'name') {
      list.sort((a, b) =>
        a.name.localeCompare(b.name)
      );
    }

    $('project-grid').innerHTML = list
      .map(
        (project) => `
          <article class="project-card">
            <span class="emoji">${project.emoji}</span>
            <h3>${project.name}</h3>
            <p>${project.desc}</p>
            <div class="project-meta">
              <span class="day">Day ${project.day}</span>
              <span class="tag">${project.category}</span>
            </div>
          </article>
        `
      )
      .join('');

    $('projects-empty').hidden = list.length > 0;
  }

  [
    'project-search',
    'project-filter',
    'project-sort'
  ].forEach((id) => {
    $(id).addEventListener('input', renderProjects);
  });
  renderProjects();

  const tabs = [...document.querySelectorAll('.tab')];
  const tabList = document.querySelector('.tab-list');
  const indicator = $('tab-indicator');
  let skillsAnimated = false;

  function moveIndicator(tab) {
    if (!tab) return;
    indicator.style.width = `${tab.offsetWidth}px`;
    indicator.style.transform =
      `translateX(${tab.offsetLeft}px)`;
  }

  function activateTab(
    tab,
    { focus = false, updateHash = true } = {}
  ) {
    tabs.forEach((currentTab) => {
      const isActive = currentTab === tab;
      const panel = $(
        currentTab.getAttribute('aria-controls')
      );

      currentTab.classList.toggle('active', isActive);
      currentTab.setAttribute(
        'aria-selected',
        String(isActive)
      );
      currentTab.tabIndex = isActive ? 0 : -1;
      panel.hidden = !isActive;
      panel.classList.toggle('active', isActive);
    });

    moveIndicator(tab);

    tabList.scrollTo({
      left:
        tab.offsetLeft -
        (tabList.clientWidth - tab.offsetWidth) / 2,
      behavior: 'smooth'
    });

    if (focus) tab.focus();

    if (updateHash) {
      history.replaceState(
        null,
        '',
        `#${tab.dataset.tab}`
      );
    }

    document.title =
      `${tab.textContent
        .trim()
        .replace(/\s+\d+$/, '')} · Tabbed Demo`;

    if (tab.dataset.tab === 'skills' && !skillsAnimated) {
      skillsAnimated = true;
      requestAnimationFrame(() => {
        document
          .querySelectorAll('.skill-fill')
          .forEach((fill) => {
            fill.style.width = `${fill.dataset.level}%`;
          });
      });
    }
  }

  tabs.forEach((tab) => {
    tab.addEventListener('click', () => activateTab(tab));
  });

  tabList.addEventListener('keydown', (event) => {
    const current = tabs.indexOf(document.activeElement);
    if (current === -1) return;

    let next = null;

    if (event.key === 'ArrowRight') {
      next = (current + 1) % tabs.length;
    }
    if (event.key === 'ArrowLeft') {
      next =
        (current - 1 + tabs.length) % tabs.length;
    }
    if (event.key === 'Home') next = 0;
    if (event.key === 'End') next = tabs.length - 1;
    if (next === null) return;

    event.preventDefault();
    event.stopPropagation();
    activateTab(tabs[next], { focus: true });
  });

  function activateFromHash() {
    const name = location.hash.slice(1);
    const tab =
      tabs.find((item) => item.dataset.tab === name) ||
      tabs[0];
    activateTab(tab, { updateHash: false });
  }

  window.addEventListener('hashchange', activateFromHash);
  activateFromHash();

  window.addEventListener('resize', () => {
    moveIndicator(
      document.querySelector('.tab.active')
    );
  });

  window.addEventListener('load', () => {
    moveIndicator(
      document.querySelector('.tab.active')
    );
  });

  const store = {
    get(key) {
      try {
        return localStorage.getItem(key);
      } catch {
        return null;
      }
    },
    set(key, value) {
      try {
        localStorage.setItem(key, value);
      } catch {}
    }
  };

  function setTheme(dark) {
    document.body.classList.toggle('dark-mode', dark);
    $('theme-toggle').textContent = dark ? '☀' : '🌙';
  }

  const savedTheme = store.get('darkMode');

  setTheme(
    savedTheme === 'true' ||
      (savedTheme === null &&
        window.matchMedia('(prefers-color-scheme: dark)')
          .matches)
  );

  $('theme-toggle').addEventListener('click', () => {
    const dark =
      !document.body.classList.contains('dark-mode');
    store.set('darkMode', String(dark));
    setTheme(dark);
  });
})();