const calendarToggle = document.getElementById("calendar-toggle");
const calendarPopup = document.getElementById("calendar-popup");
const calendarMonthLabel = document.getElementById("calendar-month-label");
const calendarGrid = document.getElementById("calendar-grid");
const prevMonthBtn = document.getElementById("prev-month");
const nextMonthBtn = document.getElementById("next-month");
const selectedDateLabel = document.getElementById("selected-date-label");

const viewButtons = document.querySelectorAll(".view-btn");
const exerciseTableBody = document.querySelector(".exercise-table tbody");
const totalKcalEl = document.getElementById("total-kcal");
const totalLabelEl = document.getElementById("total-label");
const newExerciseNameInput = document.querySelector(".new-exercise-name");
const newExerciseKcalInput = document.querySelector(".new-exercise-kcal");
const addExerciseBtn = document.getElementById("add-exercise-btn");

function getTimeInputs() {
  return Array.from(exerciseTableBody.querySelectorAll(".time-input"));
}

const recordData = {};

const today = new Date();
let selectedDate = new Date(today.getFullYear(), today.getMonth(), today.getDate());
let calendarViewDate = new Date(selectedDate.getFullYear(), selectedDate.getMonth(), 1);
let currentView = document.querySelector(".view-btn.active").dataset.view;

const WEEKDAY_LABELS = ["일", "월", "화", "수", "목", "금", "토"];
const viewLabels = {
  daily: "일간 총 칼로리 소모량",
  weekly: "주간 총 칼로리 소모량",
  monthly: "월간 총 칼로리 소모량",
};

function dateKey(date) {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

function isSameDate(a, b) {
  return (
    a.getFullYear() === b.getFullYear() &&
    a.getMonth() === b.getMonth() &&
    a.getDate() === b.getDate()
  );
}

function formatSelectedDateLabel(date) {
  return `${date.getFullYear()}년 ${date.getMonth() + 1}월 ${date.getDate()}일 (${WEEKDAY_LABELS[date.getDay()]})`;
}

function calcDateKcal(date) {
  const minutesArr = recordData[dateKey(date)];
  if (!minutesArr) return 0;

  return getTimeInputs().reduce((sum, input, i) => {
    const kcalPerHour = Number(input.closest("tr").dataset.kcalPerHour);
    const minutes = minutesArr[i] || 0;
    return sum + (kcalPerHour / 60) * minutes;
  }, 0);
}

function getWeekDates(date) {
  const day = date.getDay();
  const diffToMonday = day === 0 ? -6 : 1 - day;
  const monday = new Date(date);
  monday.setDate(date.getDate() + diffToMonday);

  const week = [];
  for (let i = 0; i < 7; i++) {
    const d = new Date(monday);
    d.setDate(monday.getDate() + i);
    week.push(d);
  }
  return week;
}

function getMonthDates(date) {
  const year = date.getFullYear();
  const month = date.getMonth();
  const daysInMonth = new Date(year, month + 1, 0).getDate();

  const dates = [];
  for (let d = 1; d <= daysInMonth; d++) {
    dates.push(new Date(year, month, d));
  }
  return dates;
}

function calcWeekKcal(date) {
  return getWeekDates(date).reduce((sum, d) => sum + calcDateKcal(d), 0);
}

function calcMonthKcal(date) {
  return getMonthDates(date).reduce((sum, d) => sum + calcDateKcal(d), 0);
}

function updateTotalKcal() {
  let total = 0;

  if (currentView === "daily") {
    total = calcDateKcal(selectedDate);
  } else if (currentView === "weekly") {
    total = calcWeekKcal(selectedDate);
  } else if (currentView === "monthly") {
    total = calcMonthKcal(selectedDate);
  }

  totalLabelEl.textContent = viewLabels[currentView];
  totalKcalEl.textContent = `${Math.round(total)} kcal`;
}

function loadSelectedDate() {
  const minutesArr = recordData[dateKey(selectedDate)];

  getTimeInputs().forEach((input, i) => {
    const minutes = minutesArr ? minutesArr[i] : 0;
    input.value = minutes ? minutes : "";
  });

  selectedDateLabel.textContent = formatSelectedDateLabel(selectedDate);
  updateTotalKcal();
}

function renderCalendar() {
  const year = calendarViewDate.getFullYear();
  const month = calendarViewDate.getMonth();
  calendarMonthLabel.textContent = `${year}년 ${month + 1}월`;

  calendarGrid.innerHTML = "";

  const firstDay = new Date(year, month, 1);
  const startOffset = firstDay.getDay() === 0 ? 6 : firstDay.getDay() - 1;
  const gridStart = new Date(year, month, 1 - startOffset);

  for (let i = 0; i < 42; i++) {
    const cellDate = new Date(gridStart);
    cellDate.setDate(gridStart.getDate() + i);

    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "calendar-day";
    btn.textContent = cellDate.getDate();

    if (cellDate.getMonth() !== month) btn.classList.add("other-month");
    if (isSameDate(cellDate, today)) btn.classList.add("today");
    if (isSameDate(cellDate, selectedDate)) btn.classList.add("selected");
    if (recordData[dateKey(cellDate)]) btn.classList.add("has-record");

    btn.addEventListener("click", () => {
      selectedDate = cellDate;
      loadSelectedDate();
      renderCalendar();
      closeCalendar();
    });

    calendarGrid.appendChild(btn);
  }
}

function openCalendar() {
  calendarPopup.hidden = false;
}

function closeCalendar() {
  calendarPopup.hidden = true;
}

calendarToggle.addEventListener("click", (e) => {
  e.stopPropagation();
  if (calendarPopup.hidden) {
    calendarViewDate = new Date(selectedDate.getFullYear(), selectedDate.getMonth(), 1);
    renderCalendar();
    openCalendar();
  } else {
    closeCalendar();
  }
});

prevMonthBtn.addEventListener("click", () => {
  calendarViewDate.setMonth(calendarViewDate.getMonth() - 1);
  renderCalendar();
});

nextMonthBtn.addEventListener("click", () => {
  calendarViewDate.setMonth(calendarViewDate.getMonth() + 1);
  renderCalendar();
});

document.addEventListener("click", (e) => {
  if (!calendarPopup.hidden && !calendarPopup.contains(e.target) && e.target !== calendarToggle) {
    closeCalendar();
  }
});

exerciseTableBody.addEventListener("input", (e) => {
  if (!e.target.classList.contains("time-input")) return;

  const inputs = getTimeInputs();
  const i = inputs.indexOf(e.target);
  const key = dateKey(selectedDate);

  if (!recordData[key]) recordData[key] = new Array(inputs.length).fill(0);
  recordData[key][i] = Number(e.target.value) || 0;
  updateTotalKcal();
});

exerciseTableBody.addEventListener("click", (e) => {
  if (!e.target.classList.contains("delete-btn")) return;

  const tr = e.target.closest("tr");
  const inputs = getTimeInputs();
  const index = inputs.indexOf(tr.querySelector(".time-input"));

  Object.keys(recordData).forEach((key) => {
    if (recordData[key].length > index) {
      recordData[key].splice(index, 1);
    }
  });

  tr.remove();
  loadSelectedDate();
  if (!calendarPopup.hidden) renderCalendar();
});

function markInvalid(input) {
  input.classList.add("input-error");
  input.focus();
  setTimeout(() => input.classList.remove("input-error"), 800);
}

addExerciseBtn.addEventListener("click", () => {
  const name = newExerciseNameInput.value.trim();
  const kcalValue = newExerciseKcalInput.value;
  const kcalPerHour = Number(kcalValue);

  if (!name) {
    markInvalid(newExerciseNameInput);
    return;
  }
  if (!kcalValue || kcalPerHour <= 0) {
    markInvalid(newExerciseKcalInput);
    return;
  }

  const tr = document.createElement("tr");
  tr.dataset.kcalPerHour = String(kcalPerHour);

  const nameTd = document.createElement("td");
  nameTd.textContent = name;

  const kcalTd = document.createElement("td");
  kcalTd.textContent = `${kcalPerHour} kcal`;

  const inputTd = document.createElement("td");
  const timeInput = document.createElement("input");
  timeInput.type = "number";
  timeInput.className = "time-input";
  timeInput.placeholder = "0";
  timeInput.min = "0";
  inputTd.appendChild(timeInput);

  const deleteTd = document.createElement("td");
  const deleteBtn = document.createElement("button");
  deleteBtn.type = "button";
  deleteBtn.className = "delete-btn";
  deleteBtn.setAttribute("aria-label", "삭제");
  deleteBtn.textContent = "×";
  deleteTd.appendChild(deleteBtn);

  tr.append(nameTd, kcalTd, inputTd, deleteTd);
  exerciseTableBody.appendChild(tr);

  newExerciseNameInput.value = "";
  newExerciseKcalInput.value = "";
  newExerciseNameInput.focus();
});

viewButtons.forEach((btn) => {
  btn.addEventListener("click", () => {
    viewButtons.forEach((b) => b.classList.remove("active"));
    btn.classList.add("active");
    currentView = btn.dataset.view;
    updateTotalKcal();
  });
});

loadSelectedDate();
