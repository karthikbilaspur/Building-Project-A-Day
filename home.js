const list = document.getElementById('project-list');

PROJECTS.forEach((project, index) => {
  const li = document.createElement('li');
  const link = document.createElement('a');
  link.href = `${project.folder}/index.html`;

  const number = document.createElement('span');
  number.className = 'project-number';
  number.textContent = String(index + 1).padStart(2, '0');

  const title = document.createElement('span');
  title.textContent = project.title;

  const arrow = document.createElement('span');
  arrow.className = 'project-arrow';
  arrow.setAttribute('aria-hidden', 'true');
  arrow.textContent = '→';

  link.append(number, title, arrow);
  li.appendChild(link);
  list.appendChild(li);
});

document.getElementById('project-count').textContent = PROJECTS.length;
document.getElementById('year').textContent = new Date().getFullYear();