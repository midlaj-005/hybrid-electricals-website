const menuToggle = document.querySelector('.menu-toggle');
const nav = document.querySelector('.main-nav');
menuToggle?.addEventListener('click', () => {
  const isOpen = nav.classList.toggle('open');
  menuToggle.setAttribute('aria-expanded', String(isOpen));
});
document.querySelectorAll('.main-nav a').forEach(link => link.addEventListener('click', () => {
  nav.classList.remove('open');
  menuToggle?.setAttribute('aria-expanded', 'false');
}));

const search = document.getElementById('productSearch');
const cards = [...document.querySelectorAll('.product-card')];
const filterButtons = [...document.querySelectorAll('.filter-btn')];
const noResults = document.getElementById('noResults');
let activeFilter = 'all';

function filterProducts() {
  const term = (search?.value || '').trim().toLowerCase();
  let visible = 0;
  cards.forEach(card => {
    const categoryMatch = activeFilter === 'all' || card.dataset.category === activeFilter;
    const searchMatch = !term || (card.dataset.search + ' ' + card.innerText).toLowerCase().includes(term);
    const show = categoryMatch && searchMatch;
    card.hidden = !show;
    if (show) visible++;
  });
  noResults.hidden = visible !== 0;
}
search?.addEventListener('input', filterProducts);
filterButtons.forEach(button => button.addEventListener('click', () => {
  filterButtons.forEach(item => item.classList.remove('selected'));
  button.classList.add('selected');
  activeFilter = button.dataset.filter;
  filterProducts();
}));

document.getElementById('year').textContent = new Date().getFullYear();

document.getElementById('enquiryForm')?.addEventListener('submit', event => {
  event.preventDefault();
  const data = new FormData(event.currentTarget);
  const subject = encodeURIComponent(`Hybrid Electricals website enquiry: ${data.get('subject')}`);
  const body = encodeURIComponent(
    `Name: ${data.get('name')}\nEmail: ${data.get('email')}\nEnquiry type: ${data.get('subject')}\n\nMessage:\n${data.get('message')}`
  );
  window.location.href = `mailto:hybridelectricalsllc@gmail.com?subject=${subject}&body=${body}`;
});
