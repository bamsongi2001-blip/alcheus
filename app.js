(() => {
  'use strict';
  const STORAGE_KEY = 'alkears_portal_v1';
  const ELEMENTS = ['불', '물', '바람', '땅', '나무'];
  const ELECTIVES = ['재련술', '연금술', '전술교련학', '마법역사학'];
  const STAT_NAMES = ['마나', '체력', '재련', '연금', '전술', '리더십', '마법역사학', '성품'];
  const defaultData = () => ({
    profile: { name: '', age: '', year: '1', semester: '1', major: '', specialization: '', elective1: '', elective2: '' },
    stats: { 마나: 0, 체력: 0, 재련: 0, 연금: 0, 전술: 0, 리더십: 0, 마법역사학: 0, 성품: 0 },
    battle: { win: 0, draw: 0, loss: 0 },
    characters: [], aptitude: null, lastSaved: null
  });
  let data = loadData();
  let toastTimer;
  let currentQuestion = 0;
  let answers = [];
  const questions = [
    { q: '예상하지 못한 위기에 처했습니다. 가장 먼저 무엇을 하겠습니까?', a: [
      ['상대가 대응하기 전에 강하게 돌파한다.', '불', '전술교련학'], ['주변의 흐름을 읽고 유연하게 대응한다.', '물', '마법역사학'], ['상황을 안정시키고 방어선을 만든다.', '땅', '재련술'], ['빠르게 움직여 허점을 찾아낸다.', '바람', '전술교련학'], ['동료를 보호하고 모두가 살아남을 방법을 찾는다.', '나무', '연금술']] },
    { q: '가장 흥미롭게 느껴지는 마법의 모습은?', a: [
      ['모든 것을 태울 듯한 압도적인 화염', '불', '전술교련학'], ['형태를 바꾸며 흐르는 물결', '물', '마법역사학'], ['흔들리지 않는 대지와 단단한 암석', '땅', '재련술'], ['하늘을 가르는 바람과 번개', '바람', '전술교련학'], ['생명을 자라게 하는 숲과 식물', '나무', '연금술']] },
    { q: '팀 과제를 맡는다면 어떤 역할이 편한가요?', a: [
      ['목표를 정하고 먼저 행동하는 역할', '불', '전술교련학'], ['여러 의견을 조율하고 해결책을 찾는 역할', '물', '마법역사학'], ['계획을 세우고 빈틈없이 뒷받침하는 역할', '땅', '재련술'], ['빠르게 판단하고 변수에 대응하는 역할', '바람', '전술교련학'], ['팀원들의 상태를 살피고 돕는 역할', '나무', '연금술']] },
    { q: '학교에서 가장 먼저 방문하고 싶은 장소는?', a: [
      ['실전 마법을 연습하는 훈련장', '불', '전술교련학'], ['오래된 기록이 가득한 도서관', '물', '마법역사학'], ['무기와 장비를 다루는 공방', '땅', '재련술'], ['대련과 전술을 연구하는 교련장', '바람', '전술교련학'], ['약초와 희귀 식물을 기르는 온실', '나무', '연금술']] },
    { q: '마법을 익힐 때 가장 중요하다고 생각하는 것은?', a: [
      ['강력한 위력과 결단력', '불', '전술교련학'], ['정교한 제어와 응용력', '물', '마법역사학'], ['기초를 다지는 꾸준함과 안정성', '땅', '재련술'], ['순간적인 판단력과 속도', '바람', '전술교련학'], ['생명에 대한 이해와 세심함', '나무', '연금술']] },
    { q: '새로운 분야를 배울 기회가 생긴다면?', a: [
      ['공격 마법과 전투 기술', '불', '전술교련학'], ['고대 마법과 역사 속 지식', '물', '마법역사학'], ['장비 제작과 무기 관리', '땅', '재련술'], ['전략 수립과 실전 지휘', '바람', '전술교련학'], ['약품과 신비한 식물의 활용', '나무', '연금술']] },
    { q: '동료가 실수해 팀이 위험해졌습니다. 당신의 선택은?', a: [
      ['내가 앞장서서 상황을 뒤집는다.', '불', '전술교련학'], ['상황을 분석해 가장 안전한 길을 찾는다.', '물', '마법역사학'], ['동료를 지키며 피해를 최소화한다.', '땅', '재련술'], ['빠르게 움직여 위험 요소를 제거한다.', '바람', '전술교련학'], ['부상자를 돌보고 팀을 재정비한다.', '나무', '연금술']] },
    { q: '졸업할 때 어떤 마법사로 기억되고 싶나요?', a: [
      ['누구도 맞설 수 없는 강력한 마법사', '불', '전술교련학'], ['어떤 상황에도 답을 찾아내는 현명한 마법사', '물', '마법역사학'], ['믿고 등을 맡길 수 있는 든든한 마법사', '땅', '재련술'], ['자유롭고 누구보다 빠르게 길을 여는 마법사', '바람', '전술교련학'], ['사람과 생명을 지키는 따뜻한 마법사', '나무', '연금술']] }
  ];
  function loadData() {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (!saved) return defaultData();
      const parsed = JSON.parse(saved);
      const base = defaultData();
      return { ...base, ...parsed, profile: { ...base.profile, ...(parsed.profile || {}) }, stats: { ...base.stats, ...(parsed.stats || {}) }, battle: { ...base.battle, ...(parsed.battle || {}) }, characters: Array.isArray(parsed.characters) ? parsed.characters : [] };
    } catch (error) { return defaultData(); }
  }
  function saveData(message = '변경 사항을 저장했습니다.') {
    data.lastSaved = new Date().toISOString();
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
    renderAll();
    showToast(message);
  }
  function showToast(message) {
    const toast = document.getElementById('toast');
    toast.textContent = message; toast.classList.add('show');
    clearTimeout(toastTimer); toastTimer = setTimeout(() => toast.classList.remove('show'), 2300);
  }
  const $ = id => document.getElementById(id);
  function navigate(view) {
    document.querySelectorAll('.view').forEach(el => el.classList.toggle('active', el.id === `view-${view}`));
    document.querySelectorAll('.nav-item').forEach(el => el.classList.toggle('active', el.dataset.view === view));
    const label = ({home:'포털 홈',profile:'학생 정보',aptitude:'속성 적성 검사',curriculum:'학사 안내',characters:'인물 사전',records:'학생 기록실'})[view] || '포털 홈';
    $('breadcrumbCurrent').textContent = label;
    $('sidebar').classList.remove('open');
    window.scrollTo({top:0,behavior:'smooth'});
    if (view === 'profile') fillProfileForm();
    if (view === 'records') renderRecords();
    if (view === 'characters') renderCharacters();
  }
  document.querySelectorAll('[data-view]').forEach(el => el.addEventListener('click', () => navigate(el.dataset.view)));
  $('mobileMenu').addEventListener('click', () => $('sidebar').classList.toggle('open'));

  function fillProfileForm() {
    const p = data.profile;
    $('studentName').value = p.name || ''; $('studentAge').value = p.age || '';
    $('studentYear').value = p.year || '1'; $('studentSemester').value = p.semester || '1';
    $('studentMajor').value = p.major || ''; $('studentSpecialization').value = p.specialization || '';
    $('elective1').value = p.elective1 || ''; $('elective2').value = p.elective2 || '';
  }
  $('profileForm').addEventListener('submit', e => {
    e.preventDefault();
    const e1 = $('elective1').value, e2 = $('elective2').value;
    if (e1 && e2 && e1 === e2) { $('electiveError').textContent = '서로 다른 선택과목 2개를 선택해주세요.'; return; }
    $('electiveError').textContent = '';
    data.profile = { name: $('studentName').value.trim(), age: $('studentAge').value, year: $('studentYear').value, semester: $('studentSemester').value, major: $('studentMajor').value, specialization: $('studentSpecialization').value, elective1: e1, elective2: e2 };
    saveData('학생 정보를 저장했습니다.'); navigate('home');
  });
  $('clearProfile').addEventListener('click', () => {
    if (!confirm('학생 기본 정보와 전공 선택을 초기화할까요? 스탯과 전투 기록은 유지됩니다.')) return;
    data.profile = defaultData().profile; data.aptitude = null; saveData('학생 정보를 초기화했습니다.'); fillProfileForm();
  });

  function startQuiz() {
    currentQuestion = 0; answers = Array(questions.length).fill(null);
    $('quizIntro').classList.add('hidden'); $('quizResult').classList.add('hidden'); $('quizArea').classList.remove('hidden'); renderQuestion();
  }
  $('startQuiz').addEventListener('click', startQuiz);
  function renderQuestion() {
    const item = questions[currentQuestion];
    $('quizCount').textContent = `QUESTION ${String(currentQuestion+1).padStart(2,'0')} / ${questions.length}`;
    $('quizPercent').textContent = `${Math.round((currentQuestion / questions.length) * 100)}%`;
    $('quizProgress').style.width = `${(currentQuestion / questions.length) * 100}%`;
    $('quizQuestion').textContent = item.q;
    $('quizOptions').innerHTML = '';
    item.a.forEach((option, index) => {
      const button = document.createElement('button'); button.type = 'button'; button.className = `quiz-option ${answers[currentQuestion] === index ? 'selected' : ''}`;
      const marker = document.createElement('span'); marker.className = 'option-marker'; marker.textContent = String.fromCharCode(65+index);
      const text = document.createElement('span'); text.textContent = option[0];
      button.append(marker,text); button.addEventListener('click', () => { answers[currentQuestion] = index; renderQuestion(); }); $('quizOptions').append(button);
    });
    $('quizPrev').disabled = currentQuestion === 0;
    $('quizNext').disabled = answers[currentQuestion] === null;
    $('quizNext').textContent = currentQuestion === questions.length-1 ? '결과 확인하기 →' : '다음 질문 →';
  }
  $('quizPrev').addEventListener('click', () => { if (currentQuestion > 0) { currentQuestion--; renderQuestion(); } });
  $('quizNext').addEventListener('click', () => {
    if (answers[currentQuestion] === null) return;
    if (currentQuestion < questions.length-1) { currentQuestion++; renderQuestion(); } else showQuizResult();
  });
  function showQuizResult() {
    const elementScore = Object.fromEntries(ELEMENTS.map(x => [x,0]));
    const electiveScore = Object.fromEntries(ELECTIVES.map(x => [x,0]));
    answers.forEach((answer, i) => { const choice = questions[i].a[answer]; elementScore[choice[1]]++; electiveScore[choice[2]]++; });
    const ranking = Object.entries(elementScore).sort((a,b) => b[1]-a[1]);
    const electiveRanking = Object.entries(electiveScore).sort((a,b) => b[1]-a[1]);
    const primary = ranking[0][0];
    const electivePicks = electiveRanking.slice(0,2).map(x => x[0]);
    const color = {'불':'#d87c63','물':'#6d9abb','바람':'#8ea8ab','땅':'#a58a65','나무':'#719675'};
    const percent = score => Math.round(score / questions.length * 100);
    let html = `<article class="card quiz-result-card"><div class="result-top"><div class="result-seal">✧</div><span class="mini-label">APTITUDE RESULT</span><h2>${primary} 속성 친화형</h2><p>답변에서 가장 높은 점수를 받은 전공 속성입니다.</p></div><div class="result-columns"><div class="result-panel"><h3>속성 적성 결과</h3>`;
    ranking.forEach(([name,score]) => { html += `<div class="result-row"><span>${name}</span><strong>${percent(score)}%</strong></div><div class="result-track"><i style="width:${percent(score)}%;background:${color[name]}"></i></div>`; });
    html += `</div><div class="result-panel"><h3>추천 선택과목</h3>`;
    electiveRanking.forEach(([name,score],i) => { html += `<div class="result-row"><span>${i<2?'★ ':''}${name}</span><strong>${score}점</strong></div>`; });
    html += `<p class="field-note">추천 과목: ${electivePicks.join(' · ')}</p></div></div><div class="result-actions"><button class="subtle-button" id="retryQuiz">다시 검사하기</button><button class="primary-button" id="applyResult">추천 결과 적용하기 →</button></div></article>`;
    $('quizArea').classList.add('hidden'); $('quizResult').innerHTML = html; $('quizResult').classList.remove('hidden');
    data.aptitude = { major: primary, electives: electivePicks, elementScore, electiveScore, completedAt: new Date().toISOString() };
    $('retryQuiz').addEventListener('click', startQuiz);
    $('applyResult').addEventListener('click', () => {
      data.profile.major = primary; data.profile.elective1 = electivePicks[0]; data.profile.elective2 = electivePicks[1];
      saveData('적성 검사 결과를 학생 정보에 적용했습니다.'); navigate('profile');
    });
  }

  function renderHome() {
    const p = data.profile; const registered = !!p.name;
    $('homeMonogram').textContent = registered ? p.name.slice(0,1) : '?';
    $('homeName').textContent = registered ? p.name : '이름을 등록해주세요';
    $('homeGrade').textContent = `${p.year || 1}학년 · ${p.semester || 1}학기`;
    $('homeMajor').textContent = p.major || '미선택';
    $('homeElectives').textContent = [p.elective1,p.elective2].filter(Boolean).join(' · ') || '미선택';
    $('profileStatus').textContent = registered ? '등록 완료' : '미등록'; $('profileStatus').classList.toggle('complete',registered);
    $('lastSaved').textContent = data.lastSaved ? `최근 저장 ${new Date(data.lastSaved).toLocaleString('ko-KR')}` : '아직 등록된 학생 정보가 없습니다.';
  }
  function renderRecords() {
    const p=data.profile;
    $('recordName').textContent=p.name || '학생 미등록'; $('recordMeta').textContent=p.name ? `${p.year}학년 · ${p.semester}학기` : '학생 정보를 먼저 등록해주세요.';
    $('recordMajor').textContent=p.major || '미선택'; $('winCount').textContent=data.battle.win; $('drawCount').textContent=data.battle.draw; $('lossCount').textContent=data.battle.loss;
    $('statFields').innerHTML='';
    STAT_NAMES.forEach(name => {
      const wrap=document.createElement('div'); wrap.className='stat-field';
      const label=document.createElement('label'); label.textContent=name; label.htmlFor=`stat-${name}`;
      const input=document.createElement('input'); input.type='number'; input.min='0'; input.max='100'; input.step='1'; input.id=`stat-${name}`; input.value=Number(data.stats[name]||0);
      const output=document.createElement('output'); output.textContent=`${input.value}/100`;
      input.addEventListener('input',()=>{ const v=Math.max(0,Math.min(100,Number(input.value)||0)); output.textContent=`${v}/100`; });
      wrap.append(label,input,output); $('statFields').append(wrap);
    });
  }
  $('saveStats').addEventListener('click', e => {
    e.preventDefault(); STAT_NAMES.forEach(name => { const val=Number($(`stat-${name}`).value); data.stats[name]=Math.max(0,Math.min(100,Number.isFinite(val)?val:0)); }); saveData('성장 스탯을 저장했습니다.');
  });
  $('editBattle').addEventListener('click', () => {
    const win=prompt('승리 횟수',String(data.battle.win)); if(win===null)return;
    const draw=prompt('무승부 횟수',String(data.battle.draw)); if(draw===null)return;
    const loss=prompt('패배 횟수',String(data.battle.loss)); if(loss===null)return;
    const values=[win,draw,loss].map(v=>Math.max(0,Math.floor(Number(v)||0)));
    data.battle={win:values[0],draw:values[1],loss:values[2]}; saveData('전투 전적을 수정했습니다.');
  });

  function renderCharacters() {
    const search=($('characterSearch').value||'').trim().toLowerCase(); const filter=$('characterFilter').value;
    const filtered=data.characters.filter(c=>(!search || `${c.name} ${c.role} ${c.element} ${c.description}`.toLowerCase().includes(search)) && (filter==='all' || c.element===filter));
    const grid=$('characterGrid'); grid.innerHTML='';
    if(!filtered.length){
      const empty=document.createElement('div'); empty.className='empty-state';
      empty.innerHTML='<div class="empty-icon">♙</div><h3>등록된 인물이 없습니다.</h3><p>알케어스의 인물 정보를 직접 추가해 나만의 도감을 만들어보세요.</p><button class="primary-button" id="emptyAdd">+ 첫 인물 등록하기</button>';
      grid.append(empty); $('emptyAdd').addEventListener('click',openCharacterModal); return;
    }
    filtered.forEach(c=>{
      const card=document.createElement('article'); card.className='card character-card';
      const head=document.createElement('div'); head.className='character-card-head';
      const icon=document.createElement('div'); icon.className='character-placeholder'; icon.textContent='♙';
      const tag=document.createElement('span'); tag.className='element-tag'; tag.textContent=`${c.element} 속성`;
      head.append(icon,tag);
      const name=document.createElement('h3'); name.textContent=c.name;
      const role=document.createElement('div'); role.className='mini-label'; role.textContent=c.role||'소속 미기록';
      const desc=document.createElement('p'); desc.textContent=c.description||'아직 등록된 소개가 없습니다.';
      const actions=document.createElement('div'); actions.className='character-actions';
      const edit=document.createElement('button'); edit.textContent='수정'; edit.addEventListener('click',()=>openCharacterModal(c.id));
      const del=document.createElement('button'); del.textContent='삭제'; del.addEventListener('click',()=>{if(confirm(`${c.name} 정보를 삭제할까요?`)){data.characters=data.characters.filter(x=>x.id!==c.id);saveData('인물 정보를 삭제했습니다.');}});
      actions.append(edit,del); card.append(head,name,role,desc,actions); grid.append(card);
    });
  }
  $('characterSearch').addEventListener('input',renderCharacters); $('characterFilter').addEventListener('change',renderCharacters);
  function openCharacterModal(id) {
    const c=data.characters.find(x=>x.id===id);
    $('characterForm').reset(); $('characterId').value=c?.id||''; $('characterName').value=c?.name||''; $('characterRole').value=c?.role||''; $('characterElement').value=c?.element||'기타'; $('characterDescription').value=c?.description||'';
    $('characterModalTitle').textContent=c?'인물 정보 수정':'인물 등록'; $('characterModal').classList.remove('hidden'); $('characterName').focus();
  }
  $('addCharacter').addEventListener('click',()=>openCharacterModal());
  document.querySelectorAll('[data-close-modal]').forEach(el=>el.addEventListener('click',()=>$('characterModal').classList.add('hidden')));
  $('characterForm').addEventListener('submit',e=>{
    e.preventDefault(); const id=$('characterId').value || (crypto.randomUUID ? crypto.randomUUID() : String(Date.now()));
    const entry={id,name:$('characterName').value.trim(),role:$('characterRole').value.trim(),element:$('characterElement').value,description:$('characterDescription').value.trim()};
    const idx=data.characters.findIndex(x=>x.id===id); if(idx>=0)data.characters[idx]=entry; else data.characters.push(entry);
    $('characterModal').classList.add('hidden'); saveData('인물 정보를 저장했습니다.');
  });

  $('exportData').addEventListener('click',()=>{
    const blob=new Blob([JSON.stringify({app:'ALKEARS_PORTAL',version:1,exportedAt:new Date().toISOString(),data},null,2)],{type:'application/json'});
    const url=URL.createObjectURL(blob); const a=document.createElement('a'); a.href=url; a.download=`alkears-student-data-${new Date().toISOString().slice(0,10)}.json`; a.click(); URL.revokeObjectURL(url); $('backupMessage').textContent='백업 파일을 다운로드했습니다.';
  });
  $('importFile').addEventListener('change',async e=>{
    const file=e.target.files?.[0]; if(!file)return;
    try{
      const parsed=JSON.parse(await file.text()); const incoming=parsed.data || parsed;
      if(!incoming || typeof incoming!=='object' || !incoming.profile || !incoming.stats || !Array.isArray(incoming.characters)) throw new Error('형식이 올바르지 않습니다.');
      if(!confirm('현재 포털 데이터를 가져온 백업 내용으로 교체할까요?')) return;
      const base=defaultData(); data={...base,...incoming,profile:{...base.profile,...incoming.profile},stats:{...base.stats,...incoming.stats},battle:{...base.battle,...incoming.battle},characters:incoming.characters};
      saveData('백업 데이터를 복원했습니다.'); $('backupMessage').textContent='백업 데이터를 성공적으로 복원했습니다.';
    }catch(err){$('backupMessage').textContent='가져오기에 실패했습니다. 알케어스 포털에서 내려받은 JSON 파일인지 확인해주세요.';}
    e.target.value='';
  });
  $('resetAll').addEventListener('click',()=>{
    if(!confirm('정말 모든 포털 데이터를 삭제할까요? 이 작업은 되돌릴 수 없습니다. 먼저 JSON 백업을 권장합니다.'))return;
    data=defaultData(); localStorage.removeItem(STORAGE_KEY); saveData('모든 포털 데이터를 초기화했습니다.'); navigate('home');
  });

  function renderAll(){renderHome(); if($('view-records').classList.contains('active'))renderRecords(); if($('view-characters').classList.contains('active'))renderCharacters();}
  renderAll();
})();
