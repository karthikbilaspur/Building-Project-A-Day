// 34 · Crowdfunding — script.js
const $ = (id) => document.getElementById(id);
const inr = (n) => '₹' + Math.round(n).toLocaleString('en-IN');

const store = {
  get(key, fallback) {
    try {
      const v = localStorage.getItem(key);
      return v === null ? fallback : JSON.parse(v);
    } catch { return fallback; }
  },
  set(key, value) {
    try { localStorage.setItem(key, JSON.stringify(value)); } catch { /* ignore */ }
  },
};

const escapeHtml = (s) => String(s).replace(/[&<>"']/g, (c) => ({
  '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
}[c]));

// ---------- Campaign data: add your campaigns here ----------
const CAMPAIGNS = [
  { id: 1, emoji: '📚', cover: 'linear-gradient(135deg,#047857,#10b981)', category: 'Education',
    creator: 'Ananya R.', goal: 150000, raised: 112450, backers: 842, daysLeft: 12, featured: true,
    title: 'Library for a Village School',
    desc: '1,000 books, reading tables and a computer corner for 300 students in rural Karnataka.',
    story: 'The government school in Hirehalli has 300 students and exactly 47 books, most older than the children reading them. We are building a proper library: 1,000 Kannada and English books, reading tables, a librarian for the first year, and two computers for digital learning. Every ₹500 puts roughly 3 new books on the shelf.',
    tiers: [[250,'Book Friend','Your name on the library wall of supporters.'],
            [500,'Shelf Sponsor','Name on a bookshelf + thank-you postcard from a student.'],
            [2500,'Reading Champion','All above + invitation to the library opening day.']],
    recentBackers: [['Priya S.',500],['Rahul M.',250],['Anonymous',1000]] },
  { id: 2, emoji: '☀', cover: 'linear-gradient(135deg,#f59e0b,#f97316)', category: 'Environment',
    creator: 'GreenGrid Team', goal: 500000, raised: 387200, backers: 1204, daysLeft: 21,
    title: 'Solar Lamps for 500 Homes',
    desc: 'Replace kerosene lamps with solar lights in off-grid hamlets near the Western Ghats.',
    story: 'Five hundred families still study, cook and work by kerosene light. A ₹1,000 solar lamp with a phone-charging port changes evenings completely: children can study after dark, and families save ₹300 a month on fuel. We have already delivered 1,200 lamps in phase one; this campaign funds the next 500 homes.',
    tiers: [[500,'Half a Lamp','Covers half the cost of one solar lamp.'],
            [1000,'Light a Home','One full lamp for a family, with your name on it.'],
            [5000,'Light a Street','Five homes lit + a photo report from the village.']],
    recentBackers: [['Kiran D.',1000],['Meera V.',500],['Arun P.',5000]] },
  { id: 3, emoji: '🤖', cover: 'linear-gradient(135deg,#4f46e5,#06b6d4)', category: 'Technology',
    creator: 'Team RoboMysuru', goal: 200000, raised: 96400, backers: 517, daysLeft: 9,
    title: 'Student Robotics Kit',
    desc: 'An affordable robotics kit so school students can build and program real robots.',
    story: 'Commercial robotics kits cost ₹15,000+, putting them out of reach for most schools. Our kit uses locally available parts, an open-source app, and costs under ₹2,500 to manufacture. Backing this campaign funds the first production run of 200 kits, half of which go free to government schools.',
    tiers: [[499,'Early Supporter','Digital badge + project updates.'],
            [2499,'Kit Owner','One robotics kit from the first batch.'],
            [9999,'School Sponsor','A kit for you + 3 kits donated to schools.']],
    recentBackers: [['Sneha R.',2499],['Vikram T.',499],['Divya N.',2499]] },
  { id: 4, emoji: '🐕', cover: 'linear-gradient(135deg,#db2777,#f59e0b)', category: 'Animals',
    creator: 'Paws of Mysuru', goal: 80000, raised: 71300, backers: 693, daysLeft: 5,
    title: 'Street Dog Sterilisation Drive',
    desc: 'Humane ABC programme for 200 street dogs — fewer puppies born on the road.',
    story: 'One unsterilised pair of dogs can lead to hundreds of puppies in a few years, most of whom do not survive. Our partner vets run a humane Animal Birth Control programme at ₹400 per dog including post-op care. This drive covers 200 dogs across five neighbourhoods.',
    tiers: [[200,'Half a Surgery','Covers half of one sterilisation.'],
            [400,'One Dog, Done','Full surgery + recovery care for one dog.'],
            [2000,'Street Hero','Five dogs covered + a visit to meet the team.']],
    recentBackers: [['Anitha K.',400],['Rohan S.',2000],['Fatima Z.',200]] },
  { id: 5, emoji: '🎬', cover: 'linear-gradient(135deg,#7c3aed,#db2777)', category: 'Creative',
    creator: 'Karthik & Friends', goal: 120000, raised: 45800, backers: 289, daysLeft: 18,
    title: 'Short Film: "Last Bus Home"',
    desc: 'A 15-minute Kannada short film shot entirely on phones, by first-time filmmakers.',
    story: 'Five friends, three phones, one night bus across Karnataka. "Last Bus Home" is a story about strangers who become family between Mysuru and Bengaluru. The budget covers travel, food, location permissions and festival submissions. Every backer gets their name in the credits.',
    tiers: [[299,'Credit Roll','Your name in the end credits.'],
            [999,'Premiere Pass','Early private screening link + poster.'],
            [4999,'Associate Producer','All above + a day on set with the crew.']],
    recentBackers: [['Nikhil B.',999],['Shreya G.',299],['Manoj H.',4999]] },
  { id: 6, emoji: '💧', cover: 'linear-gradient(135deg,#0284c7,#22d3ee)', category: 'Environment',
    creator: 'Lake Warriors', goal: 300000, raised: 264900, backers: 1580, daysLeft: 7,
    title: 'Revive Kukkarahalli Lake Shore',
    desc: 'Native tree planting, waste traps and a walking trail cleanup drive.',
    story: 'Kukkarahalli Lake is Mysuru\'s green lung, but its shore is choking on plastic and invasive weeds. This campaign funds 2,000 native saplings, floating waste traps at the inlets, and monthly cleanup drives for a year. Plant a tree in your name and watch it grow on our public map.',
    tiers: [[300,'Plant a Tree','One native sapling planted in your name.'],
            [1500,'Grove Guardian','Five trees + GPS location of your grove.'],
            [10000,'Shore Sponsor','A waste trap named after you or your family.']],
    recentBackers: [['Lakshmi P.',1500],['Deepak R.',300],['Green Club',10000]] },
  { id: 7, emoji: '🧑‍🎓', cover: 'linear-gradient(135deg,#0891b2,#4f46e5)', category: 'Education',
    creator: 'CodeForAll', goal: 100000, raised: 38200, backers: 341, daysLeft: 26,
    title: 'Free Coding Bootcamp for Girls',
    desc: 'A 12-week weekend bootcamp teaching web development to 50 school girls.',
    story: 'Fifty girls, twelve weekends, one goal: build and publish their first website. The budget covers laptops on rent, internet, snacks, and certificates. Mentors are volunteers from local tech companies. ₹2,000 sponsors one student through the entire programme.',
    tiers: [[500,'Snack Sponsor','Snacks for the class for one weekend.'],
            [2000,'Sponsor a Student','One girl through the full 12-week bootcamp.'],
            [10000,'Cohort Champion','Five students + invitation to demo day.']],
    recentBackers: [['Ishita M.',2000],['Kavya S.',500],['Tech Mahila Group',10000]] },
  { id: 8, emoji: '🏥', cover: 'linear-gradient(135deg,#dc2626,#f97316)', category: 'Health',
    creator: 'Seva Trust', goal: 250000, raised: 198750, backers: 923, daysLeft: 14,
    title: 'Mobile Health Van for Villages',
    desc: 'A monthly health camp on wheels: checkups, medicines and referrals for 12 villages.',
    story: 'The nearest hospital is 40 km away for twelve villages in our district. A mobile health van with a doctor, nurse and basic lab will visit each village monthly for a year: BP and sugar screening, maternal checkups, free medicines and hospital referrals when needed.',
    tiers: [[365,'A Rupee a Day','₹1 a day for a year of village healthcare.'],
            [1500,'Camp Sponsor','Medicines for one full village camp.'],
            [7500,'Van Partner','Your name on the van + impact report.']],
    recentBackers: [['Dr. Rao',7500],['Sunitha V.',365],['Imran A.',1500]] },
];

// My pledges persist and add to the totals
let myPledges = store.get('myPledges', []); // [{campaignId, amount, name}]
myPledges.forEach((p) => {
  const c = CAMPAIGNS.find((x) => x.id === p.campaignId);
  if (c) { c.raised += p.amount; c.backers += 1; }
});

let activeCategory = 'All';
let showMineOnly = false;
let openCampaign = null;
let selectedTierAmount = null;

const percent = (c) => Math.min(100, Math.round(c.raised / c.goal * 100));
const myTotalFor = (id) => myPledges
  .filter((p) => p.campaignId === id)
  .reduce((sum, p) => sum + p.amount, 0);

let toastTimer;
function showToast(msg) {
  const toast = $('toast');
  toast.textContent = msg;
  toast.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.remove('show'), 3000);
}

function confetti() {
  const colors = ['#047857', '#10b981', '#f59e0b', '#db2777', '#4f46e5'];
  for (let i = 0; i < 60; i++) {
    const piece = document.createElement('div');
    piece.className = 'confetti';
    const size = 6 + Math.random() * 8;
    piece.style.cssText = `left:${Math.random() * 100}vw;width:${size}px;height:${size * 0.5}px;` +
      `background:${colors[i % colors.length]};animation-duration:${1.8 + Math.random() * 1.6}s;` +
      `animation-delay:${Math.random() * 0.4}s`;
    document.body.appendChild(piece);
    setTimeout(() => piece.remove(), 4200);
  }
}

// ---------- Stats ----------
function renderStats() {
  const totalRaised = CAMPAIGNS.reduce((s, c) => s + c.raised, 0);
  const totalBackers = CAMPAIGNS.reduce((s, c) => s + c.backers, 0);
  $('stats-row').innerHTML = `
    <div class="stat-box"><strong>${inr(totalRaised)}</strong><span>raised so far</span></div>
    <div class="stat-box"><strong>${totalBackers.toLocaleString('en-IN')}</strong><span>backers</span></div>
    <div class="stat-box"><strong>${CAMPAIGNS.length}</strong><span>live campaigns</span></div>
    <div class="stat-box"><strong>${inr(myPledges.reduce((s, p) => s + p.amount, 0))}</strong><span>pledged by you</span></div>`;
  $('pledge-count').textContent = new Set(myPledges.map((p) => p.campaignId)).size;
}

// ---------- Filtering ----------
function filteredCampaigns() {
  const q = $('search-input').value.trim().toLowerCase();
  const sort = $('sort-select').value;
  const list = CAMPAIGNS.filter((c) => {
    if (showMineOnly && myTotalFor(c.id) === 0) return false;
    if (activeCategory !== 'All' && c.category !== activeCategory) return false;
    if (!q) return true;
    return (c.title + ' ' + c.desc + ' ' + c.category + ' ' + c.creator)
      .toLowerCase().includes(q);
  });
  const sorters = {
    trending: (a, b) => b.backers - a.backers,
    ending: (a, b) => a.daysLeft - b.daysLeft,
    funded: (a, b) => percent(b) - percent(a),
    goal: (a, b) => b.goal - a.goal,
  };
  return list.sort(sorters[sort]);
}

const progressHtml = (c) => `
  <div class="progress-track">
    <div class="progress-bar ${percent(c) >= 100 ? 'full' : ''}" style="width:${percent(c)}%"></div>
  </div>
  <div class="progress-stats">
    <span><strong>${inr(c.raised)}</strong> of ${inr(c.goal)}</span>
    <span>${percent(c)}% funded</span>
    <span>👥 ${c.backers.toLocaleString('en-IN')}</span>
  </div>`;

// ---------- Render ----------
function render() {
  const campaigns = filteredCampaigns();
  const isDefaultView = activeCategory === 'All' && !showMineOnly &&
    !$('search-input').value.trim();
  const featured = isDefaultView ? campaigns.find((c) => c.featured) : null;
  const gridCampaigns = featured ? campaigns.filter((c) => c !== featured) : campaigns;

  $('featured-campaign').hidden = !featured;
  if (featured) {
    $('featured-campaign').innerHTML = `
      <div class="featured-cover" style="background:${featured.cover}">${featured.emoji}</div>
      <div class="featured-info">
        <span class="tag">⭐ Campaign of the Week · ${escapeHtml(featured.category)}</span>
        <h2>${escapeHtml(featured.title)}</h2>
        <p>${escapeHtml(featured.desc)}</p>
        ${progressHtml(featured)}
      </div>`;
    $('featured-campaign').onclick = () => openReader(featured.id);
  }

  $('campaigns-grid').innerHTML = gridCampaigns.map((c) => `
    <article class="campaign-card" data-id="${c.id}" tabindex="0">
      <div class="campaign-cover" style="background:${c.cover}">
        ${c.emoji}
        ${myTotalFor(c.id) ? `<span class="backed-badge">💚 You backed ${inr(myTotalFor(c.id))}</span>` : ''}
        <span class="days-badge ${c.daysLeft <= 7 ? 'urgent' : ''}">⏳ ${c.daysLeft} days left</span>
      </div>
      <div class="campaign-info">
        <div><span class="tag">${escapeHtml(c.category)}</span></div>
        <h3>${escapeHtml(c.title)}</h3>
        <p>${escapeHtml(c.desc)}</p>
        ${progressHtml(c)}
      </div>
    </article>`).join('');

  $('empty-state').hidden = campaigns.length > 0;
  $('result-count').textContent = showMineOnly
    ? `💚 ${campaigns.length} campaign${campaigns.length === 1 ? '' : 's'} backed by you`
    : `${campaigns.length} campaign${campaigns.length === 1 ? '' : 's'}${activeCategory !== 'All' ? ' in ' + activeCategory : ''}`;

  document.querySelectorAll('.campaign-card').forEach((card) => {
    card.addEventListener('click', () => openReader(Number(card.dataset.id)));
    card.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') openReader(Number(card.dataset.id));
    });
  });
  renderStats();
}

// ---------- Filters ----------
const CATEGORIES = ['All', ...new Set(CAMPAIGNS.map((c) => c.category))];
$('filter-row').innerHTML = CATEGORIES.map((cat) =>
  `<button class="filter-chip${cat === 'All' ? ' active' : ''}" data-cat="${cat}">${cat}</button>`
).join('');
document.querySelectorAll('.filter-chip').forEach((chip) => {
  chip.addEventListener('click', () => {
    activeCategory = chip.dataset.cat;
    document.querySelectorAll('.filter-chip').forEach((c) =>
      c.classList.toggle('active', c === chip));
    render();
  });
});

let searchTimer;
$('search-input').addEventListener('input', (e) => {
  $('clear-search').hidden = e.target.value === '';
  clearTimeout(searchTimer);
  searchTimer = setTimeout(render, 160);
});
$('clear-search').addEventListener('click', () => {
  $('search-input').value = '';
  $('clear-search').hidden = true;
  render();
  $('search-input').focus();
});
$('sort-select').addEventListener('change', render);
$('my-pledges-btn').addEventListener('click', () => {
  showMineOnly = !showMineOnly;
  $('my-pledges-btn').classList.toggle('active', showMineOnly);
  render();
  if (showMineOnly && !myPledges.length) showToast('💚 You have not backed any campaign yet');
});

// ---------- Campaign reader ----------
let lastFocused = null;
function openReader(id) {
  const campaign = CAMPAIGNS.find((c) => c.id === id);
  if (!campaign) return;
  openCampaign = campaign;
  selectedTierAmount = null;
  lastFocused = document.activeElement;

  $('reader-cover').style.background = campaign.cover;
  $('reader-cover').textContent = campaign.emoji;
  $('reader-meta').textContent =
    `${campaign.category} · by ${campaign.creator} · ⏳ ${campaign.daysLeft} days left`;
  $('reader-title').textContent = campaign.title;
  $('reader-story').textContent = campaign.story;
  $('pledge-amount').value = '';
  $('pledge-msg').textContent = '';
  $('pledge-msg').classList.remove('error');
  document.querySelectorAll('#amount-row button').forEach((b) => b.classList.remove('selected'));

  renderReaderProgress();
  renderTiers();
  renderBackers();
  $('reader-scroll').scrollTop = 0;
  $('reader').hidden = false;
  document.body.style.overflow = 'hidden';
  $('reader-close').focus();
}

function renderReaderProgress() {
  const c = openCampaign;
  const bar = $('reader-progress');
  bar.style.width = '0';
  requestAnimationFrame(() => { bar.style.width = percent(c) + '%'; });
  bar.classList.toggle('full', percent(c) >= 100);
  $('reader-stats').innerHTML = `
    <span><strong>${inr(c.raised)}</strong> raised of ${inr(c.goal)} goal</span>
    <span>${percent(c)}% funded</span>
    <span>👥 ${c.backers.toLocaleString('en-IN')} backers</span>
    ${myTotalFor(c.id) ? `<span>💚 You: ${inr(myTotalFor(c.id))}</span>` : ''}`;
}

function renderTiers() {
  $('tiers-list').innerHTML = openCampaign.tiers.map(([amount, name, desc]) => `
    <button type="button" class="tier" data-tier="${amount}">
      <span class="tier-amount">${inr(amount)}</span>
      <h4>${escapeHtml(name)}</h4>
      <p>${escapeHtml(desc)}</p>
    </button>`).join('');
  document.querySelectorAll('.tier').forEach((tier) => {
    tier.addEventListener('click', () => {
      selectedTierAmount = Number(tier.dataset.tier);
      document.querySelectorAll('.tier').forEach((t) =>
        t.classList.toggle('selected', t === tier));
      document.querySelectorAll('#amount-row button').forEach((b) => b.classList.remove('selected'));
      $('pledge-amount').value = selectedTierAmount;
      $('pledge-btn').textContent = `💚 Pledge ${inr(selectedTierAmount)}`;
    });
  });
}

function renderBackers() {
  const mine = myPledges.filter((p) => p.campaignId === openCampaign.id)
    .map((p) => [p.name || 'You', p.amount, true]);
  const all = [...mine.reverse(), ...openCampaign.recentBackers.map(([n, a]) => [n, a, false])];
  $('backers-list').innerHTML = all.slice(0, 6).map(([name, amount, isMine]) => `
    <li><span>${isMine ? '💚' : '🙏'} ${escapeHtml(name)}${isMine ? ' <small>(you)</small>' : ''}</span>
    <span class="backer-amount">${inr(amount)}</span></li>`).join('');
}

function closeReader() {
  $('reader').hidden = true;
  document.body.style.overflow = '';
  openCampaign = null;
  if (lastFocused) lastFocused.focus();
  render();
}
$('reader-close').addEventListener('click', closeReader);
$('reader').addEventListener('click', (e) => { if (e.target === $('reader')) closeReader(); });
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape' && !$('reader').hidden) closeReader();
});

// ---------- Pledge ----------
document.querySelectorAll('#amount-row button').forEach((btn) => {
  btn.addEventListener('click', () => {
    document.querySelectorAll('#amount-row button').forEach((b) =>
      b.classList.toggle('selected', b === btn));
    document.querySelectorAll('.tier').forEach((t) => t.classList.remove('selected'));
    selectedTierAmount = null;
    $('pledge-amount').value = btn.dataset.amount;
    $('pledge-btn').textContent = `💚 Pledge ${inr(Number(btn.dataset.amount))}`;
  });
});
$('pledge-amount').addEventListener('input', (e) => {
  const amount = Number(e.target.value);
  $('pledge-btn').textContent = amount >= 10
    ? `💚 Pledge ${inr(amount)}` : '💚 Back This Project';
});

let pledging = false;
$('pledge-form').addEventListener('submit', (e) => {
  e.preventDefault();
  if (pledging || !openCampaign) return;
  const amount = Math.floor(Number($('pledge-amount').value));
  const name = $('pledge-name').value.trim();
  const msg = $('pledge-msg');

  if (!amount || amount < 10) {
    msg.textContent = '⚠ Please enter an amount of at least ₹10.';
    msg.classList.add('error');
    $('pledge-amount').focus();
    return;
  }

  pledging = true;
  $('pledge-btn').disabled = true;
  $('pledge-btn').textContent = 'Processing…';
  msg.classList.remove('error');
  msg.textContent = '';

  // Simulated payment
  setTimeout(() => {
    const wasFunded = percent(openCampaign) >= 100;
    openCampaign.raised += amount;
    openCampaign.backers += 1;
    myPledges.push({ campaignId: openCampaign.id, amount, name });
    store.set('myPledges', myPledges);

    pledging = false;
    $('pledge-btn').disabled = false;
    $('pledge-btn').textContent = '💚 Back This Project';
    $('pledge-amount').value = '';
    document.querySelectorAll('.tier, #amount-row button')
      .forEach((el) => el.classList.remove('selected'));

    renderReaderProgress();
    renderBackers();
    renderStats();

    const nowFunded = percent(openCampaign) >= 100;
    msg.textContent = nowFunded && !wasFunded
      ? `🎉 Your ${inr(amount)} just funded this campaign 100%! Thank you${name ? ', ' + name : ''}!`
      : `✅ Thank you${name ? ', ' + name : ''}! Your ${inr(amount)} pledge was added.`;
    confetti();
    showToast(`💚 Pledged ${inr(amount)} to "${openCampaign.title}"`);
  }, 900);
});

$('reader-share-btn').addEventListener('click', async () => {
  const url = `${location.origin}${location.pathname}#campaign-${openCampaign.id}`;
  try {
    await navigator.clipboard.writeText(url);
    showToast(`🔗 Link copied for "${openCampaign.title}"`);
  } catch {
    showToast('⚠ Copy failed — copy the URL from the address bar');
  }
});

// Deep link: #campaign-3 opens that campaign
const deepLink = location.hash.match(/^#campaign-(\d+)$/);
if (deepLink) openReader(Number(deepLink[1]));

// ---------- Dark mode + init ----------
function setTheme(dark) {
  document.body.classList.toggle('dark-mode', dark);
  $('theme-toggle').textContent = dark ? '☀' : '🌙';
}
const savedTheme = store.get('fundDarkMode', null);
setTheme(savedTheme === true ||
  (savedTheme === null && window.matchMedia('(prefers-color-scheme: dark)').matches));
$('theme-toggle').addEventListener('click', () => {
  const dark = !document.body.classList.contains('dark-mode');
  store.set('fundDarkMode', dark);
  setTheme(dark);
});

render();
