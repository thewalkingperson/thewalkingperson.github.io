const $ = selector => document.querySelector(selector);
const hero = $('.hero');
const art = $('#object');
const dialog = $('dialog');
const article = $('article');
const picks = [...document.querySelectorAll('.picks button')];
const jobs = [...document.querySelectorAll('details')];
const slides = [
  ['Saarthak', 'Bhatia', 'Software Engineer', $('.intro').innerHTML, '#ffdf46', art.alt],
  ['Flight', 'Planning', 'Anduril',
    'My optimizer cut simulated route costs by <strong>18%</strong>. Automated tests brought validation time below <strong>20 minutes</strong>.',
    '#ffac83', 'An orange flight instrument showing the horizon.'],
  ['Faster', 'Agents', 'OpenAI',
    'I designed a repository cache for coding agents. In benchmarks, median latency fell from <strong>3 seconds to 15 milliseconds</strong>.',
    '#aabffd', 'A cobalt blue floppy disk with a code symbol.'],
  ['Live', 'Telemetry', 'The Trade Desk',
    'I built a pipeline to monitor <strong>50,000+ jobs a day</strong>. Dashboards and alerts cut incident response time by <strong>40%</strong>.',
    '#87e7c8', 'A mint green oscilloscope with a glowing waveform.'],
  ['Build', 'Tools', 'Tesla',
    'I automated cleanup on build machines and linked software builds to <strong>1,000+ Jira tickets</strong> each month.',
    '#ff99a5', 'A red toolbox with a terminal prompt on the front.']
];
let current = 0;
function choose(index) {
  const next = (index + slides.length) % slides.length;
  if (next === current) return;
  current = next;
  // Reveal the new headline if the controls are below the fold on a short screen.
  if ($('.story').getBoundingClientRect().top < -10) {
    $('.story').scrollIntoView({block:'start'});
  }
  const [first, last, role, intro, color, alt] = slides[next];
  hero.dataset.slide = next;
  hero.style.setProperty('--bg', color);
  $('meta[name="theme-color"]').content = color;
  $('#first').textContent = first;
  $('#last').textContent = last;
  $('#role').textContent = role;
  $('.intro').innerHTML = intro;
  $('#explore').firstChild.nodeValue = next ? 'View details ' : 'Explore work ';
  art.src = picks[next].querySelector('img').src;
  art.alt = alt;
  picks.forEach((pick, i) => pick.setAttribute('aria-pressed', next === i));
  if (!matchMedia('(prefers-reduced-motion: reduce)').matches) {
    art.animate([{opacity:0,transform:'translateY(18px) rotate(6deg) scale(.94)'},{opacity:1,transform:'none'}],
      {duration:410,easing:'cubic-bezier(.18,.82,.19,1)'});
    $('.story').animate([{opacity:0,transform:'translateX(-10px)'},{opacity:1,transform:'none'}], {duration:280});
  }
}
picks.forEach((el, i) => el.addEventListener('click', () => choose(i)));
$('#prev').onclick = () => choose(current - 1);
$('#next').onclick = () => choose(current + 1);
document.addEventListener('keydown', e => {
  if (dialog.open || e.altKey || e.ctrlKey || e.metaKey || hero.getBoundingClientRect().bottom < innerHeight * .55) return;
  if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
    e.preventDefault();
    choose(current + (e.key === 'ArrowRight' ? 1 : -1));
  }
});
let start;
$('.visual').onpointerdown = e => {
  start = [e.clientX, e.clientY];
  e.currentTarget.setPointerCapture(e.pointerId);
};
$('.visual').onpointerup = e => {
  if (!start) return;
  const dx = e.clientX - start[0], dy = e.clientY - start[1];
  if (Math.abs(dx) > Math.max(40, Math.abs(dy)*1.4)) choose(current + (dx < 0 ? 1 : -1));
  start = null;
};
document.querySelectorAll('a[href="#work"]').forEach(el => el.onclick = () => choose(0));
function jobInfo(job, full) {
  const [company, role] = job.querySelectorAll('summary span');
  const description = [...job.querySelectorAll('p')].map(p => p.outerHTML).join('');
  return '<h3>' + (full ? company.textContent + ' · ' : '') + role.textContent + '</h3>' +
    job.querySelector('time').outerHTML + description;
}
function show(title, body) {
  article.innerHTML = '<h2 id="modal-title">' + title + '</h2>' + body;
  dialog.showModal();
  dialog.scrollTop = 0;
}
$('#explore').onclick = () => {
  if (!current) return choose(1);
  show(slides[current][2], jobInfo(jobs[current-1], false) + '<button class="pill">Next project</button>');
  $('article button').onclick = () => {
    dialog.close();
    choose(current === slides.length - 1 ? 1 : current + 1);
  };
};
$('#resume').onclick = () => {
  show('Saarthak Bhatia', '<p>Software Engineer · ' + $('.links a').outerHTML + '</p><p>' +
    $('.education').innerHTML + '</p>' + jobs.map(job => jobInfo(job, true)).join('') +
    '<h3>Skills</h3><p>Python, Java, Groovy, C, C#, C++, SQL, R, JavaScript, PyTorch, TensorFlow, Docker, Kubernetes, AWS, Linux</p>' +
    '<button class="pill">Print / Save PDF</button>');
  $('article button').onclick = () => window.print();
};
$('.close').onclick = () => dialog.close();
dialog.addEventListener('click', e => {
  if (e.target === dialog) {
    const r = dialog.getBoundingClientRect();
    if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) dialog.close();
  }
});
