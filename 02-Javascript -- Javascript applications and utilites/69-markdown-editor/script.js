const md = document.getElementById('md');
md.value = localStorage.getItem('md') || md.value;

function render() {
  document.getElementById('preview').innerHTML =
    window.marked ? marked.parse(md.value) : md.value;

  document.getElementById('count').textContent =
    md.value.trim().split(/\s+/).filter(Boolean).length + ' words';

  localStorage.setItem('md', md.value);
}

md.oninput = render;

document.querySelectorAll('[data-md]').forEach(b => {
  b.onclick = () => {
    md.setRangeText(b.dataset.md, md.selectionStart, md.selectionEnd, 'end');
    render();
  };
});

document.getElementById('dl').onclick = () => {
  let a = document.createElement('a');
  a.href = URL.createObjectURL(new Blob([md.value]));
  a.download = 'note.md';
  a.click();
};

render();