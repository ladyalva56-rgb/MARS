document.addEventListener('DOMContentLoaded', () => {
  /* --- MENÚ MÓVIL --- */
  const menuToggle = document.getElementById('menu-toggle');
  const navLinks = document.getElementById('nav-links');
  if (menuToggle && navLinks) {
    menuToggle.addEventListener('click', () => navLinks.classList.toggle('active'));
  }

  /* --- NAVEGACIÓN POR PESTAÑAS (TABS) --- */
  const tabBtns = document.querySelectorAll('.tab-btn');
  const tabContents = document.querySelectorAll('.tab-content');

  tabBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      tabBtns.forEach(b => b.classList.remove('active'));
      tabContents.forEach(c => c.classList.remove('active'));

      btn.classList.add('active');
      const target = document.getElementById(btn.dataset.tab);
      if (target) target.classList.add('active');

      if (btn.dataset.tab === 'pizarra') resizeCanvas();
    });
  });

  /* --- 1. MÉTODO POMODORO --- */
  let timerInterval = null;
  let timeLeft = 25 * 60;
  let currentModeMinutes = 25;

  const timerDisplay = document.getElementById('timer-display');
  const statusText = document.getElementById('pomo-status');
  const modeBtns = document.querySelectorAll('.mode-btn');

  function updateDisplay() {
    const mins = Math.floor(timeLeft / 60).toString().padStart(2, '0');
    const secs = (timeLeft % 60).toString().padStart(2, '0');
    if (timerDisplay) timerDisplay.textContent = `${mins}:${secs}`;
  }

  modeBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      clearInterval(timerInterval);
      timerInterval = null;
      modeBtns.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      currentModeMinutes = parseInt(btn.dataset.time, 10);
      timeLeft = currentModeMinutes * 60;
      updateDisplay();
      if (statusText) statusText.textContent = `Modo configurado: ${currentModeMinutes} minutos.`;
    });
  });

  const startBtn = document.getElementById('start-btn');
  if (startBtn) {
    startBtn.addEventListener('click', () => {
      if (timerInterval) return;
      if (statusText) statusText.textContent = '¡Sesión en curso! Mantén el enfoque.';
      timerInterval = setInterval(() => {
        if (timeLeft > 0) {
          timeLeft--;
          updateDisplay();
        } else {
          clearInterval(timerInterval);
          timerInterval = null;
          if (statusText) statusText.textContent = '🎉 ¡Tiempo terminado! Tómate un respiro.';
          alert('¡Tiempo de Pomodoro completado!');
        }
      }, 1000);
    });
  }

  const pauseBtn = document.getElementById('pause-btn');
  if (pauseBtn) {
    pauseBtn.addEventListener('click', () => {
      clearInterval(timerInterval);
      timerInterval = null;
      if (statusText) statusText.textContent = 'Temporizador en pausa.';
    });
  }

  const resetBtn = document.getElementById('reset-btn');
  if (resetBtn) {
    resetBtn.addEventListener('click', () => {
      clearInterval(timerInterval);
      timerInterval = null;
      timeLeft = currentModeMinutes * 60;
      updateDisplay();
      if (statusText) statusText.textContent = 'Temporizador reiniciado.';
    });
  }

  /* --- 2. PIZARRA CREATIVA (LÁPIZ Y PINCEL) --- */
  const canvas = document.getElementById('drawing-canvas');
  const ctx = canvas ? canvas.getContext('2d') : null;
  let painting = false;
  let currentColor = '#1E293B';
  let currentSize = 3; // Lápiz por defecto
  let isEraser = false;

  function resizeCanvas() {
    if (!canvas || !ctx) return;
    const rect = canvas.parentElement.getBoundingClientRect();
    canvas.width = rect.width > 0 ? rect.width : 800;
    canvas.height = 450;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
  }
  window.addEventListener('resize', resizeCanvas);
  resizeCanvas();

  function getPos(e) {
    const rect = canvas.getBoundingClientRect();
    const clientX = e.touches && e.touches.length > 0 ? e.touches[0].clientX : e.clientX;
    const clientY = e.touches && e.touches.length > 0 ? e.touches[0].clientY : e.clientY;
    return { x: clientX - rect.left, y: clientY - rect.top };
  }

  function startDraw(e) {
    if (!ctx) return;
    painting = true;
    const pos = getPos(e);
    ctx.beginPath();
    ctx.moveTo(pos.x, pos.y);
  }

  function draw(e) {
    if (!painting || !ctx) return;
    e.preventDefault();
    const pos = getPos(e);
    ctx.lineWidth = currentSize;
    ctx.strokeStyle = isEraser ? '#FFFFFF' : currentColor;
    ctx.lineTo(pos.x, pos.y);
    ctx.stroke();
  }

  function endDraw() { painting = false; }

  if (canvas) {
    canvas.addEventListener('mousedown', startDraw);
    canvas.addEventListener('mousemove', draw);
    canvas.addEventListener('mouseup', endDraw);
    canvas.addEventListener('mouseleave', endDraw);
    canvas.addEventListener('touchstart', startDraw, { passive: false });
    canvas.addEventListener('touchmove', draw, { passive: false });
    canvas.addEventListener('touchend', endDraw);
  }

  document.querySelectorAll('.color-swatch').forEach(swatch => {
    swatch.addEventListener('click', () => {
      document.querySelectorAll('.color-swatch').forEach(s => s.classList.remove('active'));
      swatch.classList.add('active');
      currentColor = swatch.dataset.color;
      isEraser = false;
    });
  });

  const toolBtns = document.querySelectorAll('.tool-btn');
  function setActiveTool(btn) {
    toolBtns.forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
  }

  const pencilBtn = document.getElementById('tool-pencil');
  if (pencilBtn) {
    pencilBtn.addEventListener('click', (e) => {
      setActiveTool(e.currentTarget);
      currentSize = 3;
      isEraser = false;
    });
  }

  const brushBtn = document.getElementById('tool-brush');
  if (brushBtn) {
    brushBtn.addEventListener('click', (e) => {
      setActiveTool(e.currentTarget);
      currentSize = 12;
      isEraser = false;
    });
  }

  const eraserBtn = document.getElementById('tool-eraser');
  if (eraserBtn) {
    eraserBtn.addEventListener('click', (e) => {
      setActiveTool(e.currentTarget);
      currentSize = 24;
      isEraser = true;
    });
  }

  const clearBtn = document.getElementById('clear-board');
  if (clearBtn && ctx) {
    clearBtn.addEventListener('click', () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
    });
  }

  /* --- 3. CALENDARIO DE SESIONES DE ESTUDIO --- */
  let currentDate = new Date();
  let selectedDateKey = formatDateKey(currentDate);
  let studySessions = JSON.parse(localStorage.getItem('mars_sessions')) || {
    [selectedDateKey]: [{ topic: 'Tutoría preventiva MARS', time: '16:00' }]
  };

  function formatDateKey(date) {
    return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
  }

  const monthNames = ['Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio', 'Julio', 'Agosto', 'Septiembre', 'Octubre', 'Noviembre', 'Diciembre'];

  function renderCalendar() {
    const year = currentDate.getFullYear();
    const month = currentDate.getMonth();
    const monthYearEl = document.getElementById('month-year');
    if (monthYearEl) monthYearEl.textContent = `${monthNames[month]} ${year}`;

    const firstDay = new Date(year, month, 1).getDay();
    const daysInMonth = new Date(year, month + 1, 0).getDate();
    const calDays = document.getElementById('cal-days');
    if (!calDays) return;
    calDays.innerHTML = '';

    for (let i = 0; i < firstDay; i++) {
      calDays.appendChild(document.createElement('div'));
    }

    for (let day = 1; day <= daysInMonth; day++) {
      const dayEl = document.createElement('div');
      dayEl.className = 'cal-day';
      dayEl.textContent = day;

      const dateKey = `${year}-${String(month + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
      if (dateKey === selectedDateKey) dayEl.classList.add('selected');
      if (studySessions[dateKey] && studySessions[dateKey].length > 0) dayEl.classList.add('has-event');

      dayEl.addEventListener('click', () => {
        selectedDateKey = dateKey;
        renderCalendar();
        renderSessions();
      });

      calDays.appendChild(dayEl);
    }
  }

  function renderSessions() {
    const titleEl = document.getElementById('selected-date-title');
    if (titleEl) titleEl.textContent = `Sesiones del ${selectedDateKey}`;
    const list = document.getElementById('session-list');
    if (!list) return;
    list.innerHTML = '';

    const items = studySessions[selectedDateKey] || [];
    if (items.length === 0) {
      list.innerHTML = '<li style="color:#64748B; font-size:0.9rem;">No hay sesiones programadas para este día.</li>';
      return;
    }

    items.forEach((item, index) => {
      const li = document.createElement('li');
      li.className = 'session-item';
      li.innerHTML = `
        <div>
          <strong>${item.time}</strong> · ${item.topic}
        </div>
        <button title="Eliminar" onclick="deleteSession(${index})">×</button>
      `;
      list.appendChild(li);
    });
  }

  window.deleteSession = function(index) {
    studySessions[selectedDateKey].splice(index, 1);
    localStorage.setItem('mars_sessions', JSON.stringify(studySessions));
    renderCalendar();
    renderSessions();
  };

  const sessionForm = document.getElementById('session-form');
  if (sessionForm) {
    sessionForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const topicInput = document.getElementById('session-topic');
      const timeInput = document.getElementById('session-time');
      const topic = topicInput.value.trim();
      const time = timeInput.value;
      if (!topic || !time) return;

      if (!studySessions[selectedDateKey]) studySessions[selectedDateKey] = [];
      studySessions[selectedDateKey].push({ topic, time });
      localStorage.setItem('mars_sessions', JSON.stringify(studySessions));

      topicInput.value = '';
      renderCalendar();
      renderSessions();
    });
  }

  const prevMonthBtn = document.getElementById('prev-month');
  if (prevMonthBtn) {
    prevMonthBtn.addEventListener('click', () => {
      currentDate.setMonth(currentDate.getMonth() - 1);
      renderCalendar();
    });
  }

  const nextMonthBtn = document.getElementById('next-month');
  if (nextMonthBtn) {
    nextMonthBtn.addEventListener('click', () => {
      currentDate.setMonth(currentDate.getMonth() + 1);
      renderCalendar();
    });
  }

  renderCalendar();
  renderSessions();
});
