// ============================================================================
// Pattern registry + player engine. Pattern modules call Patterns.register(def)
// where def = {
//   id, number, title, recognize, problem, complexity,
//   code: [line, line, ...],           // exact source lines shown in the code panel
//   build(): steps[]                    // steps[i] = { line, narration, view, note }
// }
// `view` is handed directly to Render.renderView(stage, view).
// ============================================================================
const Patterns = (() => {
  const registry = [];
  return {
    register(def) { registry.push(def); },
    all() { return registry.slice().sort((a, b) => a.number.localeCompare(b.number)); },
    get(id) { return registry.find((p) => p.id === id); },
  };
})();

(() => {
  const SPEEDS = { slow: 1400, medium: 800, fast: 400 };

  const state = {
    pattern: null,
    steps: [],
    index: 0,
    playing: false,
    timer: null,
    speed: 'medium',
  };

  const els = {};

  function withTransition(fn) {
    if (document.startViewTransition) {
      document.startViewTransition(fn);
    } else {
      fn();
    }
  }

  function buildSidebar() {
    const nav = els.nav;
    nav.innerHTML = '';
    Patterns.all().forEach((p) => {
      const btn = document.createElement('button');
      btn.dataset.id = p.id;
      const num = document.createElement('span');
      num.className = 'num';
      num.textContent = p.number;
      const label = document.createElement('span');
      label.textContent = p.title;
      btn.appendChild(num);
      btn.appendChild(label);
      btn.addEventListener('click', () => loadPattern(p.id));
      nav.appendChild(btn);
    });
  }

  function highlightSidebar() {
    [...els.nav.children].forEach((btn) => {
      btn.classList.toggle('active', btn.dataset.id === state.pattern.id);
    });
  }

  function buildCodePanel() {
    els.codeLines.innerHTML = '';
    state.pattern.code.forEach((line, i) => {
      const div = document.createElement('div');
      div.className = 'code-line';
      div.textContent = line || ' ';
      div.dataset.line = i;
      els.codeLines.appendChild(div);
    });
  }

  function loadPattern(id) {
    pause();
    const pattern = Patterns.get(id);
    if (!pattern) return;
    state.pattern = pattern;
    state.steps = pattern.build();
    state.index = 0;
    location.hash = id;

    els.kicker.textContent = `Pattern ${pattern.number}`;
    els.title.textContent = pattern.title;
    els.problem.textContent = pattern.problem;
    els.recognize.textContent = pattern.recognize;
    els.complexity.textContent = pattern.complexity;

    highlightSidebar();
    buildCodePanel();
    renderStep(true);
  }

  function renderStep(skipTransition) {
    const step = state.steps[state.index];
    if (!step) return;

    const doRender = () => {
      Render.renderView(els.stage, step.view);
      [...els.codeLines.children].forEach((div) => {
        div.classList.toggle('active', Number(div.dataset.line) === step.line);
      });
      if (step.line != null) {
        const active = els.codeLines.children[step.line];
        if (active) active.scrollIntoView({ block: 'center', behavior: 'smooth' });
      }
    };

    if (skipTransition) doRender(); else withTransition(doRender);

    els.narration.textContent = step.narration || '';
    els.stepLabel.textContent = step.label || 'Step';
    els.stepCounter.textContent = `${state.index + 1} / ${state.steps.length}`;
    els.progressFill.style.width = `${((state.index) / Math.max(state.steps.length - 1, 1)) * 100}%`;

    els.stepBack.disabled = state.index === 0;
    els.stepFwd.disabled = state.index === state.steps.length - 1;
  }

  function stepForward() {
    if (state.index >= state.steps.length - 1) { pause(); return; }
    state.index++;
    renderStep(false);
  }

  function stepBack() {
    if (state.index <= 0) return;
    state.index--;
    renderStep(false);
  }

  function reset() {
    pause();
    state.index = 0;
    renderStep(false);
  }

  function play() {
    if (state.playing) return;
    if (state.index >= state.steps.length - 1) state.index = 0;
    state.playing = true;
    els.playBtn.textContent = '⏸';
    state.timer = setInterval(() => {
      if (state.index >= state.steps.length - 1) { pause(); return; }
      stepForward();
    }, SPEEDS[state.speed]);
  }

  function pause() {
    state.playing = false;
    if (els.playBtn) els.playBtn.textContent = '▶';
    if (state.timer) clearInterval(state.timer);
    state.timer = null;
  }

  function togglePlay() {
    if (state.playing) pause(); else play();
  }

  function restartTimerIfPlaying() {
    if (state.playing) { pause(); play(); }
  }

  function init() {
    els.nav = document.getElementById('pattern-nav');
    els.kicker = document.getElementById('kicker');
    els.title = document.getElementById('pattern-title');
    els.problem = document.getElementById('problem-text');
    els.recognize = document.getElementById('recognize-text');
    els.complexity = document.getElementById('complexity-text');
    els.stage = document.getElementById('stage');
    els.narration = document.getElementById('narration-text');
    els.stepLabel = document.getElementById('step-label');
    els.stepCounter = document.getElementById('step-counter');
    els.progressFill = document.getElementById('progress-fill');
    els.progressTrack = document.getElementById('progress-track');
    els.codeLines = document.getElementById('code-lines');
    els.playBtn = document.getElementById('btn-play');
    els.stepBack = document.getElementById('btn-step-back');
    els.stepFwd = document.getElementById('btn-step-fwd');
    els.resetBtn = document.getElementById('btn-reset');
    els.speedSelect = document.getElementById('speed-select');

    buildSidebar();

    els.playBtn.addEventListener('click', togglePlay);
    els.stepBack.addEventListener('click', () => { pause(); stepBack(); });
    els.stepFwd.addEventListener('click', () => { pause(); stepForward(); });
    els.resetBtn.addEventListener('click', reset);
    els.speedSelect.addEventListener('change', (e) => {
      state.speed = e.target.value;
      restartTimerIfPlaying();
    });
    els.progressTrack.addEventListener('click', (e) => {
      const rect = els.progressTrack.getBoundingClientRect();
      const pct = (e.clientX - rect.left) / rect.width;
      pause();
      state.index = Math.round(pct * (state.steps.length - 1));
      renderStep(false);
    });

    document.addEventListener('keydown', (e) => {
      if (e.target.tagName === 'SELECT' || e.target.tagName === 'INPUT') return;
      if (e.code === 'Space') { e.preventDefault(); togglePlay(); }
      else if (e.code === 'ArrowRight') { pause(); stepForward(); }
      else if (e.code === 'ArrowLeft') { pause(); stepBack(); }
      else if (e.code === 'KeyR') { reset(); }
    });

    const initial = (location.hash || '').replace('#', '') || Patterns.all()[0].id;
    loadPattern(Patterns.get(initial) ? initial : Patterns.all()[0].id);
  }

  document.addEventListener('DOMContentLoaded', init);
})();
