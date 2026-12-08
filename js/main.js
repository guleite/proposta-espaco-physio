/* Espaço Physio — interações */
(() => {
  const WA_NUMBER = '556139655552';
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const lerp = (a, b, t) => a + (b - a) * t;

  /* ---------- load moment: headline stretches, ring draws ---------- */
  requestAnimationFrame(() => requestAnimationFrame(() => {
    $('.hero h1').classList.add('go');
    $('.hero').classList.add('go');
  }));

  /* ---------- scroll reveal ---------- */
  if (!reduce && 'IntersectionObserver' in window) {
    const groups = [
      ['h2', ''],
      ['.hero-copy > *', ''],
      ['.breathe-copy > p, .breathe-controls, .breathe-stage', ''],
      ['.match-head p, .chips .chip, .match-status, .mods .mod', ''],
      ['.evo-head p, .evo-words, .evo-control, .evo-phase, .evo-note', ''],
      ['.trial-copy > p, .trial-copy > .btn, .ages .age', ''],
      ['.trial-photo, .team-photo', 'photo'],
      ['.plans-head p, .tabs, .panels, .plans-foot', ''],
      ['.units-copy > p, .unit-list li, .unit-actions, .map', ''],
      ['.stories-head p, .dial, .dial-nav', ''],
      ['.team-copy p, .read-list li', ''],
      ['.final p, .final .btn, .foot-brand, .foot-col', '']
    ];
    groups.forEach(([sel, kind]) => $$(sel).forEach(el => {
      if (el.closest('.form-layer')) return;
      el.setAttribute('data-reveal', kind);
    }));

    const settle = el => {
      // hand the element back to its normal styles once the entrance is over
      const wait = (parseFloat(el.style.getPropertyValue('--d')) || 0) + 1900;
      setTimeout(() => { el.removeAttribute('data-reveal'); el.classList.remove('in'); el.style.removeProperty('--d'); }, wait);
    };
    const io = new IntersectionObserver(entries => {
      const batch = entries.filter(e => e.isIntersecting)
        .sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top || a.boundingClientRect.left - b.boundingClientRect.left);
      batch.forEach((e, i) => {
        const el = e.target;
        el.style.setProperty('--d', Math.min(i, 8) * 70 + 'ms');
        el.classList.add('in');
        io.unobserve(el);
        settle(el);
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -6% 0px' });
    $$('[data-reveal]').forEach(el => io.observe(el));

    /* parallax on photos + hero ring turning with the scroll */
    const para = $$('.hero-photo img, .trial-photo img, .team-photo img');
    const heroRing = $('.hero-ring');
    let ticking = false;
    const drift = () => {
      ticking = false;
      const vh = window.innerHeight;
      para.forEach(img => {
        const r = img.parentElement.getBoundingClientRect();
        if (r.bottom < -100 || r.top > vh + 100) return;
        const off = (r.top + r.height / 2 - vh / 2) * -0.07;
        img.style.setProperty('--py', off.toFixed(1) + 'px');
      });
      if (window.scrollY < vh * 1.5) heroRing.style.setProperty('--rr', (window.scrollY * 0.08).toFixed(1) + 'deg');
    };
    window.addEventListener('scroll', () => { if (!ticking) { ticking = true; requestAnimationFrame(drift); } }, { passive: true });
    drift();
  }

  /* ---------- topbar + floating button ---------- */
  const topbar = $('.topbar');
  const waFloat = $('.wa-float');
  const onScroll = () => {
    const y = window.scrollY;
    topbar.classList.toggle('scrolled', y > 10);
    waFloat.classList.toggle('show', y > 480);
  };
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  /* ---------- mobile menu ---------- */
  const menuBtn = $('.menu-toggle');
  const menu = $('#menuMobile');
  const setMenu = open => {
    menuBtn.setAttribute('aria-expanded', open);
    menuBtn.setAttribute('aria-label', open ? 'Fechar menu' : 'Abrir menu');
    menu.hidden = !open;
  };
  menuBtn.addEventListener('click', () => setMenu(menu.hidden));
  $$('a, button', menu).forEach(el => el.addEventListener('click', () => setMenu(false)));

  /* ---------- breathing ring ---------- */
  const pulse = $('#breathePulse');
  const word = $('#breatheWord');
  const count = $('#breatheCount');
  const bBtn = $('#breatheBtn');
  const CYCLES = 5;
  const PHASES = [
    { label: 'Inspire', scale: 1, ms: 4000 },
    { label: 'Segure', scale: 1, ms: 2000 },
    { label: 'Solte o ar', scale: .5, ms: 6000 }
  ];
  let bTimer = null, bRunning = false;

  const stopBreath = (msg = 'Pronto?') => {
    clearTimeout(bTimer); bRunning = false;
    pulse.style.transitionDuration = '1.2s';
    pulse.style.transform = 'scale(.5)';
    word.textContent = msg;
    bBtn.textContent = 'Começar a respirar';
    bBtn.setAttribute('aria-pressed', 'false');
  };
  const runBreath = (cycle = 0, phase = 0) => {
    if (cycle >= CYCLES) {
      stopBreath('Muito bem.');
      count.textContent = 'Você completou 1 minuto. É assim que começa cada aula.';
      return;
    }
    const p = PHASES[phase];
    pulse.style.transitionDuration = (reduce ? 10 : p.ms) + 'ms';
    pulse.style.transform = `scale(${p.scale})`;
    word.textContent = p.label;
    count.textContent = `Ciclo ${cycle + 1} de ${CYCLES}`;
    bTimer = setTimeout(() => {
      const next = (phase + 1) % PHASES.length;
      runBreath(next === 0 ? cycle + 1 : cycle, next);
    }, p.ms);
  };
  bBtn.addEventListener('click', () => {
    if (bRunning) { stopBreath(); count.textContent = '5 ciclos, cerca de 1 minuto'; return; }
    bRunning = true;
    bBtn.textContent = 'Parar';
    bBtn.setAttribute('aria-pressed', 'true');
    runBreath();
  });

  /* ---------- matcher ---------- */
  const chips = $$('.chip');
  const mods = $('#mods');
  const modItems = $$('.mod', mods);
  const status = $('#matchStatus');
  const defaultStatus = status.innerHTML;
  const numWords = ['nenhum', 'um', 'dois', 'três', 'quatro', 'cinco', 'seis', 'sete'];
  chips.forEach(chip => {
    chip.setAttribute('aria-pressed', 'false');
    chip.addEventListener('click', () => {
      const on = chip.getAttribute('aria-pressed') !== 'true';
      chips.forEach(c => c.setAttribute('aria-pressed', 'false'));
      if (!on) {
        mods.classList.remove('filtering');
        modItems.forEach(m => m.classList.remove('is-match'));
        status.innerHTML = defaultStatus;
        return;
      }
      chip.setAttribute('aria-pressed', 'true');
      const tag = chip.dataset.tag;
      let n = 0; const names = [];
      modItems.forEach(m => {
        const hit = m.dataset.tags.split(' ').includes(tag);
        m.classList.toggle('is-match', hit);
        if (hit) { n++; names.push(m.dataset.servico); }
      });
      mods.classList.add('filtering');
      const list = names.length > 1 ? names.slice(0, -1).join(', ') + ' e ' + names.at(-1) : names[0];
      status.innerHTML = `Para <strong>${chip.textContent.toLowerCase()}</strong>, ${n > 1 ? 'costumam ajudar' : 'costuma ajudar'} ${numWords[n] || n} ${n > 1 ? 'atendimentos' : 'atendimento'}: ${list}.`;
    });
  });

  /* ---------- evolução: dor shrinks, movimento grows ---------- */
  const range = $('#evoRange');
  const wDor = $('#wDor'), wMov = $('#wMov');
  const evoDay = $('#evoDay'), evoPhase = $('#evoPhase'), evoDesc = $('#evoDesc'), evoBox = $('#evoText');
  const STAGES = [
    { to: 7, t: 'Avaliação e primeiros alívios', d: 'Conhecemos sua história, avaliamos postura e movimento e definimos metas juntos. As primeiras sessões já trabalham o alívio.' },
    { to: 21, t: 'Mobilidade de volta', d: 'Exercícios e técnicas manuais devolvem amplitude às articulações. O corpo começa a confiar no movimento de novo.' },
    { to: 42, t: 'Fortalecimento', d: 'Com menos dor, entra a carga: músculos estabilizadores, respiração e controle. É aqui que o Pilates e o RPG ganham espaço.' },
    { to: 60, t: 'Autonomia', d: 'Você aprende a manter os resultados no dia a dia e decide, com o fisioterapeuta, os próximos passos do cuidado.' }
  ];
  let stageIdx = 0;
  const paintEvo = () => {
    const v = +range.value;
    const t = (v - 1) / 59;
    const mobile = window.innerWidth <= 640;
    const k = mobile ? 1.5 : 1; // bigger relative size on phones (stacked words)
    const dSize = lerp(14, 4.2, t) * k, mSize = lerp(3.6, 10.6, t) * (mobile ? 1.05 : 1);
    wDor.style.fontSize = `max(20px, min(${dSize}vw, ${dSize * 12.4 / k}px))`;
    wMov.style.fontSize = `max(20px, min(${mSize}vw, ${mSize * 12.4}px))`;
    wDor.style.fontVariationSettings = `"wdth" ${lerp(125, 62, t).toFixed(1)}, "wght" ${lerp(900, 160, t).toFixed(0)}`;
    wMov.style.fontVariationSettings = `"wdth" ${lerp(62, 125, t).toFixed(1)}, "wght" ${lerp(160, 860, t).toFixed(0)}`;
    wDor.style.opacity = lerp(1, .55, t).toFixed(2);
    range.style.setProperty('--p', (t * 100) + '%');
    evoDay.textContent = 'Dia ' + v;
    const idx = STAGES.findIndex(s => v <= s.to);
    if (idx !== stageIdx) {
      stageIdx = idx;
      evoPhase.textContent = STAGES[idx].t;
      evoDesc.textContent = STAGES[idx].d;
      evoBox.classList.remove('swap'); void evoBox.offsetWidth; evoBox.classList.add('swap');
    }
    range.setAttribute('aria-valuetext', `Dia ${v}: ${STAGES[idx].t}`);
  };
  range.addEventListener('input', paintEvo);
  window.addEventListener('resize', paintEvo);
  paintEvo();

  /* gentle hint: slide the line once when the section first appears */
  if (!reduce && 'IntersectionObserver' in window) {
    const io = new IntersectionObserver(entries => {
      if (!entries[0].isIntersecting) return;
      io.disconnect();
      if (+range.value !== 1) return;
      let v = 1;
      const step = () => {
        if (document.activeElement === range) return;
        v += 1; range.value = v; paintEvo();
        if (v < 18) setTimeout(step, 45);
      };
      setTimeout(step, 500);
    }, { threshold: .55 });
    io.observe($('.evo-words'));
  }

  /* ---------- convênios tabs ---------- */
  const tabs = $$('.tab');
  const selectTab = (tab, focus) => {
    tabs.forEach(t => {
      const on = t === tab;
      t.setAttribute('aria-selected', on);
      t.tabIndex = on ? 0 : -1;
      const panel = document.getElementById(t.getAttribute('aria-controls'));
      panel.hidden = !on;
      if (on) $$('li', panel).forEach((li, i) => { li.style.animationDelay = (i * 35) + 'ms'; });
    });
    if (focus) tab.focus();
  };
  tabs.forEach((tab, i) => {
    tab.addEventListener('click', () => selectTab(tab));
    tab.addEventListener('keydown', e => {
      if (e.key === 'ArrowRight') selectTab(tabs[(i + 1) % tabs.length], true);
      if (e.key === 'ArrowLeft') selectTab(tabs[(i - 1 + tabs.length) % tabs.length], true);
    });
  });

  /* ---------- unidades ---------- */
  const UNITS = {
    noroeste: { name: 'Noroeste', url: 'https://g.co/kgs/SqVvUY' },
    norte: { name: 'Asa Norte', url: 'https://g.co/kgs/CUgWDJ' },
    sul: { name: 'Asa Sul', url: 'https://g.co/kgs/cGfdcv' },
    lago: { name: 'Lago Sul', url: 'https://g.co/kgs/SWptKA' }
  };
  const unitBtns = $$('.unit');
  const pins = $$('.pin');
  const route = $('#unitRoute'), book = $('#unitBook');
  const setUnit = key => {
    unitBtns.forEach(b => b.setAttribute('aria-pressed', b.dataset.unit === key));
    pins.forEach(p => p.classList.toggle('active', p.dataset.unit === key));
    route.href = UNITS[key].url;
    route.textContent = 'Como chegar: ' + UNITS[key].name;
    book.dataset.unidade = UNITS[key].name;
  };
  unitBtns.forEach(b => b.addEventListener('click', () => setUnit(b.dataset.unit)));
  pins.forEach(p => p.addEventListener('click', () => setUnit(p.dataset.unit)));
  setUnit('norte');

  /* ---------- histórias: ring dial ---------- */
  const STORIES = [
    { i: 'A', n: 'Almir', w: 'Desde a abertura, em 2007', t: 'Faz RPG, fisioterapia e Pilates na unidade da 316 Norte por indicação médica desde que a clínica abriu.' },
    { i: 'JA', n: 'José Augusto', w: 'Desde a inauguração', t: 'Ele e a esposa treinam na clínica desde o início e destacam os profissionais, os aparelhos e a higiene do espaço.' },
    { i: 'IM', n: 'Izabel Muniz', w: 'Há mais de 10 anos', t: 'Pratica Pilates na Espaço Physio há mais de uma década e recomenda a experiência.' },
    { i: 'TV', n: 'Terezinha Vieira', w: 'Na reabilitação', t: 'O marido fez fisioterapia após cirurgias no coração e no cérebro e se recuperou sem sequelas.' },
    { i: 'TA', n: 'Thaís Costa Almeida', w: 'Na gestação', t: 'Fez fisioterapia pélvica com a Aline Oliveira durante a gravidez e recomenda o cuidado da equipe.' },
    { i: 'YG', n: 'Yasmim Galeno', w: 'No dia a dia', t: 'Elogia a atenção das atendentes e o trabalho do fisioterapeuta Silas.' },
    { i: 'MC', n: 'Milena Coutinho', w: 'No dia a dia', t: 'Recomenda a equipe pela qualidade do tratamento.' },
    { i: 'CM', n: 'Cauê Mello', w: 'Do primeiro contato', t: 'Destaca a recepção, inclusive pelo WhatsApp, e o cuidado dos fisioterapeutas.' }
  ];
  const dial = $('#dial'), track = $('#dialTrack');
  const dWhen = $('#dialWhen'), dText = $('#dialText'), dName = $('#dialName'), dCenter = $('.dial-center');
  const step = 360 / STORIES.length;
  let cur = 0, rot = 0, auto = null;
  const dots = STORIES.map((s, i) => {
    const b = document.createElement('button');
    b.type = 'button'; b.className = 'dial-dot'; b.textContent = s.i;
    b.setAttribute('aria-label', s.n);
    b.addEventListener('click', () => { stopAuto(); go(i); });
    track.appendChild(b);
    return b;
  });
  const layout = () => {
    const R = $('#dialOrbit').offsetWidth * 0.425;
    track.style.transform = `rotate(${rot}deg)`;
    dots.forEach((d, i) => {
      const a = i * step;
      d.style.transform = `rotate(${a}deg) translateY(${-R}px) rotate(${-a - rot}deg)`;
    });
  };
  const go = i => {
    const target = -i * step;
    let delta = ((target - rot) % 360 + 540) % 360 - 180; // shortest way round
    rot += delta;
    cur = i;
    dots.forEach((d, k) => d.setAttribute('aria-pressed', k === i));
    const s = STORIES[i];
    dWhen.textContent = s.w; dText.textContent = s.t; dName.textContent = s.n;
    $('#dialTextM').textContent = s.t;
    dCenter.classList.remove('swap'); void dCenter.offsetWidth; dCenter.classList.add('swap');
    layout();
  };
  const stopAuto = () => { clearInterval(auto); auto = null; };
  $('#dialPrev').addEventListener('click', () => { stopAuto(); go((cur - 1 + STORIES.length) % STORIES.length); });
  $('#dialNext').addEventListener('click', () => { stopAuto(); go((cur + 1) % STORIES.length); });
  window.addEventListener('resize', layout);
  go(0);
  if (!reduce && 'IntersectionObserver' in window) {
    new IntersectionObserver(([e]) => {
      if (e.isIntersecting && auto === null && !dial.dataset.touched) {
        auto = setInterval(() => go((cur + 1) % STORIES.length), 6500);
      } else if (!e.isIntersecting && auto) { stopAuto(); }
    }, { threshold: .4 }).observe(dial);
    dial.addEventListener('pointerdown', () => { dial.dataset.touched = '1'; stopAuto(); });
  }

  /* ---------- qualifying form ---------- */
  const layer = $('#formLayer');
  const form = $('#leadForm');
  const steps = $$('.q', form);
  const TOTAL = steps.length;
  const bar = $('#formBar'), stepLabel = $('#formStep');
  const back = $('#formBack'), foot = $('#formFoot');
  const done = $('#formDone');
  const planField = $('#planField'), planName = $('#planName');
  const fName = $('#fName'), fPhone = $('#fPhone');
  let at = 1, lastFocus = null;

  // number badges on options + datalist from convênios section
  steps.forEach(q => $$('.opt span', q).forEach((sp, i) => sp.dataset.key = i + 1));
  const dl = $('#planOptions');
  $$('.plan-list li').forEach(li => { const o = document.createElement('option'); o.value = li.textContent; dl.appendChild(o); });

  const show = (n, dir = 1) => {
    at = n;
    steps.forEach(q => { q.hidden = +q.dataset.step !== n; q.classList.remove('enter', 'enter-back'); });
    const q = steps[n - 1];
    q.classList.add(dir > 0 ? 'enter' : 'enter-back');
    bar.style.width = (n / TOTAL * 100) + '%';
    stepLabel.textContent = `Passo ${n} de ${TOTAL}`;
    back.hidden = n === 1;
    form.scrollTop = 0;
    const checked = $('input:checked', q);
    const first = checked || $('input, textarea', q);
    setTimeout(() => (n === TOTAL ? fName : first)?.focus({ preventScroll: true }), 60);
  };

  const firstOpenStep = () => {
    for (const q of steps) {
      const key = q.dataset.key;
      if (key === 'contato') return +q.dataset.step;
      if (!form.querySelector(`input[name="${key}"]:checked`)) return +q.dataset.step;
      if (key === 'pagamento' && form.pagamento.value === 'Convênio' && !planName.value.trim()) return +q.dataset.step;
    }
    return 1;
  };

  const preset = (name, value) => {
    if (!value) return;
    const inp = $$(`input[name="${name}"]`, form).find(i => i.value === value);
    if (inp) inp.checked = true;
  };

  const openForm = trigger => {
    lastFocus = trigger || document.activeElement;
    resetForm(false);
    if (trigger) {
      preset('servico', trigger.dataset.servico);
      preset('motivo', trigger.dataset.motivo);
      preset('unidade', trigger.dataset.unidade);
      preset('pagamento', trigger.dataset.pagamento);
    }
    planField.hidden = form.pagamento.value !== 'Convênio';
    layer.hidden = false;
    document.body.style.overflow = 'hidden';
    show(firstOpenStep());
  };
  const closeForm = () => {
    layer.hidden = true;
    document.body.style.overflow = '';
    lastFocus?.focus?.();
  };
  const resetForm = (focus = true) => {
    form.reset();
    planField.hidden = true;
    [fName, fPhone].forEach(i => i.removeAttribute('aria-invalid'));
    $$('.err', form).forEach(e => e.hidden = true);
    done.hidden = true;
    foot.hidden = false;
    $('.form-progress').hidden = false;
    if (focus) show(1);
  };

  document.addEventListener('click', e => {
    const t = e.target.closest('.js-open-form');
    if (t) { e.preventDefault(); openForm(t); }
  });
  $('#formClose').addEventListener('click', closeForm);
  layer.addEventListener('click', e => { if (e.target === layer) closeForm(); });
  back.addEventListener('click', () => show(Math.max(1, at - 1), -1));
  $('#formRestart').addEventListener('click', () => resetForm(true));

  // auto-advance on choice
  form.addEventListener('change', e => {
    const inp = e.target;
    if (inp.type !== 'radio') return;
    if (inp.name === 'pagamento') {
      planField.hidden = inp.value !== 'Convênio';
      if (inp.value === 'Convênio') { setTimeout(() => planName.focus(), 80); return; }
    }
    setTimeout(() => show(at + 1), reduce ? 0 : 320);
  });
  $('[data-next]', planField).addEventListener('click', () => show(at + 1));
  planName.addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); show(at + 1); } });

  // keyboard: digits pick, Esc closes, Tab stays inside
  layer.addEventListener('keydown', e => {
    if (e.key === 'Escape') { closeForm(); return; }
    if (e.key === 'Tab') {
      const f = $$('button, a[href], input, textarea', layer)
        .filter(el => el.offsetParent !== null && !el.closest('[hidden]'));
      if (!f.length) return;
      if (e.shiftKey && document.activeElement === f[0]) { e.preventDefault(); f.at(-1).focus(); }
      else if (!e.shiftKey && document.activeElement === f.at(-1)) { e.preventDefault(); f[0].focus(); }
      return;
    }
    const tag = document.activeElement.tagName;
    if ((tag === 'INPUT' && document.activeElement.type !== 'radio') || tag === 'TEXTAREA') return;
    if (/^[1-9]$/.test(e.key)) {
      const opts = $$('input[type=radio]', steps[at - 1]);
      const o = opts[+e.key - 1];
      if (o) { o.checked = true; o.dispatchEvent(new Event('change', { bubbles: true })); }
    }
  });

  // phone mask
  fPhone.addEventListener('input', () => {
    let d = fPhone.value.replace(/\D/g, '').slice(0, 11);
    let out = d;
    if (d.length > 2) out = `(${d.slice(0, 2)}) ${d.slice(2)}`;
    if (d.length > 7) out = `(${d.slice(0, 2)}) ${d.slice(2, d.length - 4)}-${d.slice(-4)}`;
    fPhone.value = out;
    if (fPhone.getAttribute('aria-invalid')) validate(false);
  });

  const validate = (focus = true) => {
    const nameOk = fName.value.trim().length >= 2;
    const digits = fPhone.value.replace(/\D/g, '');
    const phoneOk = digits.length >= 10 && digits.length <= 11;
    fName.setAttribute('aria-invalid', !nameOk); $('#errName').hidden = nameOk;
    fPhone.setAttribute('aria-invalid', !phoneOk); $('#errPhone').hidden = phoneOk;
    if (focus) (!nameOk ? fName : !phoneOk ? fPhone : null)?.focus();
    return nameOk && phoneOk;
  };

  form.addEventListener('submit', e => {
    e.preventDefault();
    if (!validate()) return;
    const v = name => form.querySelector(`input[name="${name}"]:checked`)?.value || 'Não informado';
    const pag = v('pagamento') === 'Convênio' && planName.value.trim() ? `Convênio (${planName.value.trim()})` : v('pagamento');
    const data = [
      ['Atendimento', v('servico')],
      ['Motivo', v('motivo')],
      ['Unidade', v('unidade')],
      ['Forma', pag],
      ['Período', v('periodo')],
      ['WhatsApp', fPhone.value]
    ];
    const nome = fName.value.trim();
    const obs = $('#fNote').value.trim();
    const msg = [
      `Olá, Espaço Physio! Vim pelo site e gostaria de agendar.`,
      ``,
      `*Nome:* ${nome}`,
      ...data.map(([k, val]) => `*${k}:* ${val}`),
      obs ? `*Observações:* ${obs}` : null
    ].filter(l => l !== null).join('\n');
    const url = `https://wa.me/${WA_NUMBER}?text=${encodeURIComponent(msg)}`;

    $('#waAgain').href = url;
    $('#doneName').textContent = nome.split(' ')[0];
    $('#doneSum').innerHTML = data.slice(0, 5).map(([k, val]) => `<dt>${k}</dt><dd>${val.replace(/[<>&]/g, '')}</dd>`).join('');
    steps.forEach(q => q.hidden = true);
    done.hidden = false;
    foot.hidden = true;
    bar.style.width = '100%';
    stepLabel.textContent = 'Enviado';
    // restart animations of the check
    $$('.done-check *', done).forEach(el => { el.style.animation = 'none'; el.getBoundingClientRect(); el.style.animation = ''; });
    done.focus({ preventScroll: true });
    window.open(url, '_blank', 'noopener');
  });
})();
