(async () => {
const app = document.querySelector('#app');
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
const fail = m => app.innerHTML = `<p>${m}</p><a href="home.html">ホームへ</a>`;
let goal;
try {
  const id = new URLSearchParams(location.search).get('id');
  goal = (await getGoals()).find(g => g.id === id);
} catch { return fail('読み込みに失敗しました'); }
if (!goal) return fail('目標が見つかりませんでした');
const tasks = goal.tasks || [], done = tasks.filter(t => t.done).length;
const rate = d => tasks.length ? Math.round(d / tasks.length * 100) : 0;
const progress = rate(done);
goal.story ||= { currentPage:0, choices:{}, startedAt:new Date().toISOString() };
goal.story.choices ||= {};
const last = STORY_PAGES.findLastIndex(p => progress >= p.need);
let page = Math.max(0, Math.min(goal.story.currentPage || 0, last));
const since = goal.updatedAt || goal.createdAt;
const stalled = goal.status !== '達成' && since && Date.now() - new Date(since) >= 7 * 864e5;

// ---- 切り絵風の場面 ----
const shape = (d, fill, cls = '') => `<path class="${cls}" d="${d}" fill="${fill}"/>`;
const dot = (x, y, r, fill, cls = '') => `<circle class="${cls}" cx="${x}" cy="${y}" r="${r}" fill="${fill}"/>`;
const flower = (x, y, c) => [[0,-7],[7,0],[0,7],[-7,0]].map(([a,b]) => dot(x+a, y+b, 6, c)).join('') + dot(x, y, 4, '#ffd65a');
const egg = shape('M160 95C130 95 118 140 122 158C128 188 192 188 198 158C202 140 190 95 160 95Z', '#fff7d6');
const dragon = (x, y) => `<g transform="translate(${x} ${y})"><g class="st-float">${shape('M-8 0L-48-26L-36 8Z','#f29b7f')}${shape('M8 0L48-26L36 8Z','#f29b7f')}<ellipse cx="0" cy="16" rx="20" ry="24" fill="#4fb6a5"/>${dot(0,-14,19,'#5cc7b4')}${shape('M-12-28L-8-44L-2-31ZM12-28L8-44L2-31Z','#ffd65a')}${dot(-7,-16,3,'#20283B')}${dot(7,-16,3,'#20283B')}${shape('M14 32Q48 44 44 18Q36 32 16 22Z','#4fb6a5')}</g></g>`;
const fog = [[60,120],[160,145],[265,115]].map(([x,y]) => `<ellipse class="st-float" cx="${x}" cy="${y}" rx="85" ry="26" fill="#eef1f5" opacity=".85"/>`).join('');
const blooms = n => Array.from({ length:n }, (_, i) => flower(20 + (i*67)%290, 170 + (i*23)%45, ['#ff8fa3','#fff','#b79cf0'][i%3])).join('');
const SCENES = {
  egg:   { sky:'#2f3a5c', land:'#8a6f55', art: dot(160,140,66,'#ffe58a','st-glow') + egg + [40,90,240,285].map((x,i) => dot(x, 30+(i%2)*25, 3, '#fff', 'st-glow')).join('') },
  hatch: { sky:'#ffd9a8', land:'#a98a63', art: dragon(160,125) + shape('M120 155L135 143L148 160L162 142L176 160L188 145L200 155Q190 190 160 190Q128 188 120 155Z','#fff7d6') },
  sprout:{ sky:'#bfe4ff', land:'#b59b6a', art: dragon(105,135) + [190,230,272].map(x => shape(`M${x} 185V160Q${x-24} 140 ${x-22} 162Q${x-10} 172 ${x} 165Q${x+4} 140 ${x+25} 148Q${x+20} 172 ${x} 168`,'#5faa55')).join('') },
  fog:   { sky:'#9aa7b8', land:'#7f8a72', art: dragon(160,135) + fog },
  field: { sky:'#bfe4ff', land:'#8fcf7a', art: dot(270,45,24,'#ffd65a') + blooms(12) + dragon(160,120) },
  ending:{ sky:'#ffd1dc', land:'#7cc46a', art: shape('M30 180Q160-60 290 180','none') + blooms(22) + dragon(160,75) + [50,110,220,275].map((x,i) => dot(x, 35+(i%2)*30, 5, '#ffd65a', 'st-glow')).join('') }
};
const svg = k => { const s = SCENES[k]; return `<svg class="st-scene" viewBox="0 0 320 220" aria-hidden="true"><rect width="320" height="220" fill="${s.sky}"/>${shape('M0 165Q70 105 150 160Q240 100 320 150V220H0Z','#d9c9a3')}${shape('M0 180Q90 150 180 180T320 172V220H0Z', s.land)}${s.art}</svg>`; };

// 物語側の保存では updatedAt を変えない（停滞判定を保つため）
async function save() {
  if (goal.visibility === '公開') goal.visibility = '全体公開';
  try { await saveGoal(goal); }
  catch { app.querySelector('#st-msg').textContent = 'しおりや選択を保存できませんでした。'; }
}
function render() {
  const p = STORY_PAGES[page], open = page <= last, choice = goal.story.choices.page4;
  let need = 1; while (done + need < tasks.length && rate(done + need) < p.need) need++;
  let text = p.text.replaceAll('{title}', () => goal.title);
  if (p.after?.[choice]) text += '\n' + p.after[choice];
  const q = encodeURIComponent(goal.id);
  app.innerHTML = `<h2>${esc(goal.title)}</h2><p>進捗 ${progress}%</p>
  <div class="${open ? '' : 'st-locked'} ${stalled ? 'st-stall' : ''}" style="position:relative">${svg(p.scene)}${stalled ? '<div style="position:absolute;inset:0;background:#fff6;border-radius:16px"></div>' : ''}</div>
  <section class="card" aria-live="polite"><p style="white-space:pre-line">${open ? esc(text) : tasks.length ? `タスクをあと${need}個達成すると開きます` : 'タスクを追加して達成すると開きます'}</p>
  ${stalled ? '<p>世界は待っているよ。小さな一歩で、また進もう。</p>' : ''}
  ${open && p.choices ? Object.entries(p.choices).map(([k,v]) => `<button class="btn st-btn" data-c="${k}" aria-pressed="${choice === k}">${choice === k ? '✓ ' : ''}${v}</button>`).join('') : ''}
  ${open && page === 5 ? `<p>⭐ 達成おめでとう！ ⭐</p><a class="st-btn" href="album.html">思い出アルバムへ</a>` : ''}</section>
  <nav class="st-nav" aria-label="ページ送り"><button data-go="${page-1}" ${page ? '' : 'disabled'}>前へ</button><span class="st-dots">${STORY_PAGES.map((_,i) => `<button data-go="${i}" aria-label="${i+1}ページ目" ${i === page ? 'aria-current="page"' : ''}>${i === page ? '●' : '○'}</button>`).join('')}</span><button data-go="${page+1}" ${page < 5 ? '' : 'disabled'}>次へ</button></nav>
  <p id="st-msg" role="alert"></p><a class="st-btn" href="goal-detail.html?id=${q}">目標詳細へ</a>`;
}
function move(n) {
  if (n < 0 || n >= STORY_PAGES.length) return;
  page = n; render();
  if (n <= last) { goal.story.currentPage = n; save(); }
}
app.onclick = e => {
  const { go, c } = e.target.dataset;
  if (go !== undefined) move(Number(go));
  if (c) { goal.story.choices.page4 = c; render(); save(); }
};
document.onkeydown = e => { if (e.key === 'ArrowLeft') move(page-1); if (e.key === 'ArrowRight') move(page+1); };
render();
})();
