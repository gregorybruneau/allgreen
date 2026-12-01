// The shell puts the failure, encoded, in the fragment; "Restart" loads index.html?retry, which the shell catches.
const texts = {
  en: { starting: 'Allgreen is starting…', failed: 'Allgreen could not start', retry: 'Restart' },
  fr: { starting: 'Allgreen démarre…', failed: 'Allgreen n’a pas pu démarrer', retry: 'Relancer' },
}
const lang = navigator.language.toLowerCase().startsWith('fr') ? 'fr' : 'en'
document.documentElement.lang = lang
for (const element of document.querySelectorAll('[data-text]')) {
  element.textContent = texts[lang][element.dataset.text]
}

function render() {
  const failure = location.hash.slice(1)
  document.getElementById('starting').hidden = Boolean(failure)
  document.getElementById('failed').hidden = !failure
  document.getElementById('details').textContent = failure ? decodeURIComponent(failure) : ''
}
window.addEventListener('hashchange', render)
render()
