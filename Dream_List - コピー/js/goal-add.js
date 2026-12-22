(async () => {
const app = document.querySelector('#app');
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
const newId = () => crypto.randomUUID ? crypto.randomUUID() : Date.now().toString(36) + Math.random().toString(36).slice(2);
const id = new URLSearchParams(location.search).get('id');
const back = id ? `goal-detail.html?id=${encodeURIComponent(id)}` : 'home.html';
try {
  const old = id ? (await getGoals()).find(g => g.id === id) : null;
  if (id && !old) { app.innerHTML = '<p>目標が見つかりませんでした</p><a href="home.html">ホームへ</a>'; return; }
  const v = old || { priority:'中', visibility:'自分のみ' };
  const vis = v.visibility === '公開' ? '全体公開' : v.visibility || '自分のみ';
  const cats = ['勉強','運動','創作','生活','仕事','その他'];
  if (v.category && !cats.includes(v.category)) cats.push(v.category); // 旧データのカテゴリーを残す
  app.innerHTML = `<h2>${id ? '目標を編集' : '夢・目標を追加'}</h2><form id="ga-form" novalidate>
  <label class="ga-field">タイトル（必須）<input name="title" maxlength="50" value="${esc(v.title)}"></label><p class="ga-err" id="ga-e-title" role="alert"></p>
  <label class="ga-field">説明・理由<textarea name="description" maxlength="200" rows="3">${esc(v.description)}</textarea></label>
  <label class="ga-field">カテゴリー<select name="category">${cats.map(c => `<option ${c === v.category ? 'selected' : ''}>${esc(c)}</option>`).join('')}</select></label>
  <label class="ga-field">期限<input type="date" name="deadline" value="${esc(v.deadline)}"></label><p class="ga-warn" id="ga-w" role="status"></p>
  <fieldset class="ga-set"><legend>優先度</legend><div class="ga-seg">${['高','中','低'].map(p => `<label><input type="radio" name="priority" value="${p}" ${p === (v.priority || '中') ? 'checked' : ''}><span>${p}</span></label>`).join('')}</div></fieldset>
  <fieldset class="ga-set"><legend>公開範囲</legend>${[['自分のみ','自分だけの記録にします'],['友達のみ','友達が応援できます'],['全体公開','だれでも見られます']].map(([x,d]) => `<label class="ga-vis"><input type="radio" name="visibility" value="${x}" ${x === vis ? 'checked' : ''}><span>${x}<br><small>${d}</small></span></label>`).join('')}</fieldset>
  <fieldset class="ga-set"><legend>小さなタスク（1〜10件）</legend><div id="ga-tasks"></div><p class="ga-err" id="ga-e-tasks" role="alert"></p><button type="button" id="ga-more">タスクを追加</button></fieldset>
  <button class="btn ga-btn" id="ga-send">${id ? '変更を保存' : '登録して物語を始める'}</button><a class="ga-btn" href="${back}">キャンセル</a></form>`;
  const $ = s => app.querySelector(s), form = $('#ga-form'), list = $('#ga-tasks');
  const limit = () => $('#ga-more').disabled = list.children.length >= 10;
  const addRow = (t = {}) => {
    const row = document.createElement('div');
    row.className = 'ga-row'; row.dataset.id = t.id || '';
    row.innerHTML = `<input class="ga-name" aria-label="タスク名" placeholder="例：参考書を開く" value="${esc(t.title)}"><button type="button">削除</button><input type="date" aria-label="タスクの期限（任意）" value="${esc(t.deadline)}">`;
    row.querySelector('button').onclick = () => { row.remove(); limit(); };
    list.append(row); limit();
  };
  (old?.tasks?.length ? old.tasks : [{}]).forEach(addRow);
  $('#ga-more').onclick = () => addRow();
  const warn = () => { const d = form.deadline.value; $('#ga-w').textContent = d && d < new Date().toLocaleDateString('sv') ? '期限が過去の日付です（このまま保存できます）' : ''; };
  form.deadline.onchange = warn; warn();
  form.onsubmit = async e => {
    e.preventDefault();
    const title = form.title.value.trim(), rows = [...list.children];
    $('#ga-e-title').textContent = title ? '' : 'タイトルを入力してください';
    const empty = rows.filter(r => !r.querySelector('.ga-name').value.trim());
    $('#ga-e-tasks').textContent = !rows.length ? 'タスクを1件以上追加してください' : empty.length ? '空のタスク名を入力するか、行を削除してください' : '';
    if (!title || !rows.length || empty.length) { (title ? empty[0]?.querySelector('input') || $('#ga-more') : form.title).focus(); return; }
    $('#ga-send').disabled = true;
    const now = new Date().toISOString();
    const tasks = rows.map(r => {
      const [name, date] = r.querySelectorAll('input');
      const prev = old?.tasks?.find(t => t.id === r.dataset.id) || { id:newId(), done:false, createdAt:now, completedAt:null };
      return { ...prev, title:name.value.trim(), deadline:date.value };
    });
    const all = tasks.every(t => t.done);
    const goal = { ...(old || { id:newId(), createdAt:now, story:{ currentPage:0, choices:{}, startedAt:now } }),
      ...Object.fromEntries(new FormData(form)), title, tasks, updatedAt:now,
      status: all ? '達成' : old?.status === '未着手' ? '未着手' : '挑戦中', achievedAt: all ? old?.achievedAt || now : null };
    try { await saveGoal(goal); location.href = `${id ? 'goal-detail' : 'story'}.html?id=${encodeURIComponent(goal.id)}`; }
    catch { $('#ga-send').disabled = false; $('#ga-e-tasks').textContent = '保存できませんでした。もう一度お試しください。'; }
  };
} catch { app.innerHTML = `<p>読み込みに失敗しました。</p><a href="${back}">戻る</a>`; }
})();
