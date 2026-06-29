let moveMode = false;
let selectedSession = null;
let availableSlots = [];
let pendingTarget = null;
let lastMove = null; // for undo: { key, idx, original }

// ── Drag state ──────────────────────────────────────────────────────────────────
let dragState = null; // { ghost, startX, startY, moved, slot }

function setMoveBtnActive(active) {
  document.querySelectorAll(".move-icon-btn").forEach((btn) => {
    if (active) btn.classList.add("active");
    else btn.classList.remove("active");
  });
}

function setConfirmBtnVisible(visible) {
  document.querySelectorAll(".confirm-move-btn").forEach((btn) => {
    btn.style.display = visible ? "inline-flex" : "none";
  });
}

function setCancelBtnVisible(visible) {
  document.querySelectorAll(".cancel-move-btn").forEach((btn) => {
    btn.style.display = visible ? "inline-flex" : "none";
  });
}

function setConfirmBtnText(text) {
  document.querySelectorAll(".confirm-move-btn").forEach((btn) => {
    btn.textContent = text;
  });
}

window.toggleMoveMode = function () {
  cancelDrag();
  moveMode = !moveMode;
  if (!moveMode) {
    selectedSession = null;
    availableSlots = [];
    pendingTarget = null;
    lastMove = null;
    setMoveBtnActive(false);
    setConfirmBtnVisible(false);
    setCancelBtnVisible(false);
    setConfirmBtnText("Confirm");
  } else {
    setMoveBtnActive(true);
  }
  closeDrawer();
  renderCalendar();
};

window.selectSession = function (session) {
  if (!moveMode) return;
  if (selectedSession && selectedSession.day === session.day && selectedSession.start === session.start && selectedSession.code === session.code && availableSlots.length) {
    return;
  }
  selectedSession = session;
  availableSlots = findAvailableSlots(session);
  renderCalendar();
  setConfirmBtnVisible(false);
  setCancelBtnVisible(false);
};

function findAvailableSlots(session) {
  const allSessions = SESSIONS[`${currentProgram}-${currentYear}`] || [];
  const candidates = [];
  for (let d = 0; d < 5; d++) {
    for (let h = 8; h <= 17; h++) {
      const duration = session.end - session.start;
      if (h + duration > 18) continue;
      const overlapsRest = window.BREAKS.some((b) => h < b.end && h + duration > b.start);
      if (overlapsRest) continue;
      const conflict = allSessions.some(
        (s) =>
          s.day === d &&
          s.start < h + duration &&
          s.end > h &&
          s !== session,
      );
      if (!conflict) {
        candidates.push({ day: d, start: h, end: h + duration });
      }
    }
  }

  const shuffled = [...candidates].sort(() => Math.random() - 0.5);
  const count = Math.min(4, shuffled.length);
  const picked = new Set();
  const result = [];
  for (const c of shuffled) {
    const key = `${c.day}-${c.start}`;
    if (!picked.has(key)) {
      picked.add(key);
      result.push(c);
    }
    if (result.length >= count) break;
  }
  return result;
}

window.confirmMove = function () {
  if (!selectedSession || !pendingTarget) {
    window.doneMove();
    return;
  }
  const key = `${currentProgram}-${currentYear}`;
  const list = SESSIONS[key] || [];
  const idx = list.findIndex(
    (s) =>
      s.day === selectedSession.day &&
      s.start === selectedSession.start &&
      s.code === selectedSession.code,
  );
  if (idx < 0) return;
  lastMove = { key, idx, original: { ...list[idx] } };
  list[idx] = { ...list[idx], day: pendingTarget.day, start: pendingTarget.start, end: pendingTarget.end };

  selectedSession = null;
  availableSlots = [];
  pendingTarget = null;
  renderCalendar();
  toast("Session moved");

  setConfirmBtnVisible(true);
  setConfirmBtnText("Done");
  setCancelBtnVisible(true);
};

window.doneMove = function () {
  moveMode = false;
  lastMove = null;
  setMoveBtnActive(false);
  setConfirmBtnVisible(false);
  setCancelBtnVisible(false);
  setConfirmBtnText("Confirm");
  renderCalendar();
};

window.undoMove = function () {
  if (!lastMove) return;
  const { key, idx, original } = lastMove;
  const list = SESSIONS[key] || [];
  if (idx >= 0 && idx < list.length) {
    list[idx] = original;
  }
  lastMove = null;
  moveMode = false;
  setMoveBtnActive(false);
  setConfirmBtnVisible(false);
  setCancelBtnVisible(false);
  setConfirmBtnText("Confirm");
  renderCalendar();
  toast("Move undone");
};

window.cancelMove = function () {
  if (lastMove) {
    window.undoMove();
    return;
  }
  cancelDrag();
  selectedSession = null;
  availableSlots = [];
  pendingTarget = null;
  moveMode = false;
  setMoveBtnActive(false);
  setConfirmBtnVisible(false);
  setCancelBtnVisible(false);
  setConfirmBtnText("Confirm");
  renderCalendar();
};

window.isMoveMode = function () {
  return moveMode;
};

window.getSelectedSession = function () {
  return selectedSession;
};

window.getAvailableSlots = function () {
  return availableSlots;
};

window.getPendingTarget = function () {
  return pendingTarget;
};

window.setPendingTarget = function (slot) {
  pendingTarget = slot;
  renderCalendar();
};

// ── Drag & Drop ─────────────────────────────────────────────────────────────────

function cancelDrag() {
  if (dragState) {
    if (dragState.ghost) dragState.ghost.remove();
    document.querySelectorAll(".drop-slot.is-drag-hover").forEach((s) => s.classList.remove("is-drag-hover"));
    document.removeEventListener("mousemove", onDragMove);
    document.removeEventListener("mouseup", onDragEnd);
    document.removeEventListener("touchmove", onTouchDragMove);
    document.removeEventListener("touchend", onTouchDragEnd);
    dragState = null;
  }
}

function startDrag(session, e) {
  cancelDrag();
  window.selectSession(session);

  const clientX = e.clientX || (e.touches && e.touches[0].clientX);
  const clientY = e.clientY || (e.touches && e.touches[0].clientY);
  if (clientX == null) return;

  dragState = { ghost: null, startX: clientX, startY: clientY, moved: false, session };

  if (e.type === "mousedown") {
    document.addEventListener("mousemove", onDragMove);
    document.addEventListener("mouseup", onDragEnd);
  } else {
    document.addEventListener("touchmove", onTouchDragMove, { passive: false });
    document.addEventListener("touchend", onTouchDragEnd);
  }
}

function createGhost() {
  if (dragState && dragState.ghost) return;
  const session = dragState && dragState.session;
  if (!session) return;

  const ghost = document.createElement("div");
  ghost.className = "drag-ghost";
  ghost.innerHTML = `
    <div class="dg-type">${session.type || "Lecture"}</div>
    <div class="dg-code">${session.code}</div>
    <div class="dg-name">${session.name}</div>
  `;
  const container = document.querySelector(".timetable-layout:fullscreen, .timetable-layout.is-fullscreen") || document.body;
  container.appendChild(ghost);
  dragState.ghost = ghost;
  dragState.moved = true;

  requestAnimationFrame(() => ghost.classList.add("in"));
}

function moveGhost(clientX, clientY) {
  if (!dragState || !dragState.ghost) return;
  const w = dragState.ghost.offsetWidth;
  const h = dragState.ghost.offsetHeight;
  dragState.ghost.style.left = (clientX - w / 2) + "px";
  dragState.ghost.style.top = (clientY - h / 2 - 8) + "px";

  const el = document.elementFromPoint(clientX, clientY);
  const slot = el && el.closest(".drop-slot");
  document.querySelectorAll(".drop-slot.is-drag-hover").forEach((s) => s.classList.remove("is-drag-hover"));
  if (slot) {
    slot.classList.add("is-drag-hover");
    dragState.slot = slot;
  } else {
    dragState.slot = null;
  }
}

function completeDrag(clientX, clientY) {
  if (!dragState) return;

  if (dragState.ghost) {
    dragState.ghost.classList.remove("in");
    dragState.ghost.classList.add("out");
    setTimeout(() => { if (dragState && dragState.ghost) dragState.ghost.remove(); }, 200);
  }
  document.querySelectorAll(".drop-slot.is-drag-hover").forEach((s) => s.classList.remove("is-drag-hover"));

  const el = clientX != null ? document.elementFromPoint(clientX, clientY) : null;
  const slotEl = el && el.closest(".drop-slot");
  let dropped = false;
  if (slotEl) {
    const onclick = slotEl.getAttribute("onclick");
    const match = onclick && onclick.match(/\{day:(\d+),start:(\d+),end:(\d+)\}/);
    if (match) {
      const slot = { day: parseInt(match[1]), start: parseInt(match[2]), end: parseInt(match[3]) };
      window.setPendingTarget(slot);
      window.confirmMove();
      dropped = true;
    }
  }

  if (!dropped) {
    window.cancelMove();
  }

  document.removeEventListener("mousemove", onDragMove);
  document.removeEventListener("mouseup", onDragEnd);
  document.removeEventListener("touchmove", onTouchDragMove);
  document.removeEventListener("touchend", onTouchDragEnd);
  dragState = null;
}

function onDragMove(e) {
  if (!dragState) return;
  e.preventDefault();
  const dx = e.clientX - dragState.startX;
  const dy = e.clientY - dragState.startY;
  if (!dragState.moved && Math.abs(dx) < 5 && Math.abs(dy) < 5) return;

  if (!dragState.ghost) createGhost();
  moveGhost(e.clientX, e.clientY);
}

function onDragEnd(e) {
  if (!dragState) return;
  const dx = e.clientX - dragState.startX;
  const dy = e.clientY - dragState.startY;
  if (!dragState.moved && Math.abs(dx) < 5 && Math.abs(dy) < 5) {
    cancelDrag();
    return;
  }
  completeDrag(e.clientX, e.clientY);
}

function onTouchDragMove(e) {
  if (!dragState) return;
  e.preventDefault();
  const t = e.touches[0];
  const dx = t.clientX - dragState.startX;
  const dy = t.clientY - dragState.startY;
  if (!dragState.moved && Math.abs(dx) < 5 && Math.abs(dy) < 5) return;

  if (!dragState.ghost) createGhost();
  moveGhost(t.clientX, t.clientY);
}

function onTouchDragEnd(e) {
  if (!dragState) return;
  const t = e.changedTouches[0];
  completeDrag(t.clientX, t.clientY);
}

// Grid event delegation
function onGridAction(e) {
  const lecture = e.target.closest(".lecture-block");
  if (!lecture) return;

  if (window.isMoveMode && window.isMoveMode()) {
    if (e.type === "mousedown" || e.type === "touchstart") {
      const s = lecture.dataset.session;
      if (!s) return;
      try {
        const session = JSON.parse(s);
        startDrag(session, e);
      } catch (err) { /* ignore */ }
    }
    return;
  }

  if (e.type === "click" && !(window.isMoveMode && window.isMoveMode())) {
    const s = lecture.dataset.session;
    if (!s) return;
    try {
      const session = JSON.parse(s);
      openSlot(session);
    } catch (err) { /* ignore */ }
  }
}

function initMoveDrag() {
  const grid = document.getElementById("calendarGrid");
  if (!grid) return;
  grid.removeEventListener("mousedown", onGridAction);
  grid.removeEventListener("click", onGridAction);
  grid.removeEventListener("touchstart", onGridAction);
  grid.addEventListener("mousedown", onGridAction);
  grid.addEventListener("click", onGridAction);
  grid.addEventListener("touchstart", onGridAction, { passive: true });
}

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", initMoveDrag);
} else {
  initMoveDrag();
}
