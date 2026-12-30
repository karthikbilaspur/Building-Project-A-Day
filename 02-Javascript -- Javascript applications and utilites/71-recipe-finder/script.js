let favs = JSON.parse(localStorage.getItem('favs') || '[]');
const $ = id => document.getElementById(id);

function render(m) {
  $('grid').innerHTML = m
    ? m.map(x => `
        <div class="card" style="width:240px">
          <img src="${x.strMealThumb}">
          <h3>${x.strMeal}</h3>
          <button onclick="openMeal('${x.idMeal}')">View</button>
          <button onclick="fav('${x.idMeal}')">❤</button>
        </div>
      `).join('')
    : 'No recipes';
}

window.openMeal = async id => {
  let m = (await (await fetch(
    'https://www.themealdb.com/api/json/v1/1/lookup.php?i=' + id
  )).json()).meals[0];

  let ing = [];
  for (let i = 1; i <= 20; i++) {
    if (m['strIngredient' + i]) ing.push(m['strIngredient' + i]);
  }

  $('modal').innerHTML = `
    <h2>${m.strMeal}</h2>
    <img src="${m.strMealThumb}">
    <p>${ing.join(', ')}</p>
    <p>${m.strInstructions.slice(0, 600)}...</p>
    <button onclick="document.getElementById('modal').close()">Close</button>
  `;
  $('modal').showModal();
};

window.fav = async id => {
  favs.some(f => f.idMeal === id)
    ? favs = favs.filter(f => f.idMeal !== id)
    : favs.push((await (await fetch(
        'https://www.themealdb.com/api/json/v1/1/lookup.php?i=' + id
      )).json()).meals[0]);

  localStorage.setItem('favs', JSON.stringify(favs));
};

$('search').onclick = async () => render(
  (await (await fetch(
    'https://www.themealdb.com/api/json/v1/1/search.php?s=' + encodeURIComponent($('q').value)
  )).json()).meals
);

$('random').onclick = async () => render(
  (await (await fetch(
    'https://www.themealdb.com/api/json/v1/1/random.php'
  )).json()).meals
);

$('favBtn').onclick = () => render(favs);

$('q').value = 'pasta';
$('search').click();