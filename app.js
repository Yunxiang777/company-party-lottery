(() => {
  const KEY = 'company-party-mvp-v1';
  const options = [
    { id: 'food', icon: '♨', name: '今晚的美食', description: '好好吃一頓，犒賞辛苦的自己' },
    { id: 'prize', icon: '✳', name: '期待抽大獎', description: '下一個喊到的名字會是我嗎？' },
    { id: 'show', icon: '♫', name: '精彩表演', description: '準備好掌聲與尖叫了嗎' },
    { id: 'friends', icon: '☻', name: '和大家團聚', description: '難得今晚我們都在一起' },
  ];
  const defaults = { votes: {}, selected: null, winners: [], names: '' };
  let state;
  try { state = { ...defaults, ...JSON.parse(localStorage.getItem(KEY) || '{}') }; }
  catch { state = { ...defaults }; }
  const save = () => localStorage.setItem(KEY, JSON.stringify(state));
  const escapeHtml = (value) => String(value).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
  function renderVotes() {
    const total = options.reduce((sum, item) => sum + (Number(state.votes[item.id]) || 0), 0);
    document.querySelector('#vote-options').innerHTML = options.map(item => `<button class="vote-card ${state.selected === item.id ? 'selected' : ''}" data-vote="${item.id}" aria-pressed="${state.selected === item.id}"><span class="vote-icon">${item.icon}</span><span class="vote-name">${item.name}</span><span class="vote-desc">${item.description}</span>${state.selected === item.id ? '<span class="vote-check">✓ 已投票</span>' : ''}</button>`).join('');
    document.querySelector('#vote-results').innerHTML = options.map(item => { const count = Number(state.votes[item.id]) || 0; const pct = total ? Math.round(count / total * 100) : 0; return `<div class="result-row"><div class="result-meta"><span>${item.name}</span><span>${pct}% · ${count} 票</span></div><div class="bar"><i style="width:${pct}%"></i></div></div>`; }).join('');
  }
  renderVotes();
  document.querySelector('#vote-options').addEventListener('click', event => {
    const button = event.target.closest('[data-vote]'); if (!button) return;
    const id = button.dataset.vote;
    if (state.selected === id) return;
    if (state.selected) state.votes[state.selected] = Math.max(0, (Number(state.votes[state.selected]) || 0) - 1);
    state.selected = id; state.votes[id] = (Number(state.votes[id]) || 0) + 1; save(); renderVotes();
  });
  const textarea = document.querySelector('#names');
  textarea.value = state.names || '';
  textarea.addEventListener('input', () => { state.names = textarea.value; save(); });
  function renderWinner() {
    document.querySelector('#winner-count').textContent = state.winners.length ? `已抽出 ${state.winners.length} 位` : '尚未抽獎';
    document.querySelector('#winner-name').textContent = state.winners.length ? state.winners[state.winners.length - 1] : '好運正在路上';
    document.querySelector('#winner-card').classList.toggle('has-winner', state.winners.length > 0);
  }
  renderWinner();
  document.querySelector('#draw-button').addEventListener('click', () => {
    const names = textarea.value.split(/[\n,，、;；]+/).map(name => name.trim()).filter(Boolean);
    if (!names.length) { textarea.focus(); textarea.setCustomValidity('請先輸入至少一位參加者姓名'); textarea.reportValidity(); textarea.addEventListener('input', () => textarea.setCustomValidity(''), { once: true }); return; }
    const available = names.filter(name => !state.winners.includes(name));
    if (!available.length) { document.querySelector('#winner-name').textContent = '名單已全數抽完'; return; }
    const button = document.querySelector('#draw-button'); button.disabled = true;
    const winner = available[Math.floor(Math.random() * available.length)];
    let ticks = 0;
    const timer = setInterval(() => {
      document.querySelector('#winner-name').textContent = available[Math.floor(Math.random() * available.length)];
      if (++ticks >= 13) { clearInterval(timer); state.winners.push(winner); save(); renderWinner(); button.disabled = false; }
    }, 75);
  });
  document.querySelector('#reset-winners').addEventListener('click', () => {
    state.winners = []; save(); renderWinner();
  });
})();
