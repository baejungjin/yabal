document.addEventListener("DOMContentLoaded", () => {
  let schedules = [];
  const now = new Date();
  let currentYear = now.getFullYear();
  let currentMonth = now.getMonth() + 1;
  const yearInput = document.getElementById("year-input");
  const monthInput = document.getElementById("month-input");
  const generateBtn = document.getElementById("generate-btn");
  const calendarEl = document.getElementById("calendar");
  const scheduleListEl = document.getElementById("schedule-list");
  const scheduleAreaHeader = document.querySelector(".schedule-area h3");

  const modal = document.getElementById("schedule-modal");
  const closeModalBtn = modal.querySelector(".close-btn");
  const saveScheduleBtn = document.getElementById("save-schedule-btn");
  const selectedDateEl = document.getElementById("selected-date");
  const scheduleIdEl = document.getElementById("schedule-id");
  const scheduleDateEl = document.getElementById("schedule-date");
  const titleEl = document.getElementById("schedule-title");
  const contentEl = document.getElementById("schedule-content");
  const categoryEl = document.getElementById("schedule-category");
  const priorityEl = document.getElementById("schedule-priority");

  const detailModal = document.getElementById("schedule-detail-modal");
  const closeDetailModalBtn = detailModal.querySelector(".close-btn");
  const editScheduleBtn = document.getElementById("edit-schedule-btn");
  const deleteScheduleBtn = document.getElementById("delete-schedule-btn");
  let currentDetailScheduleId = null;

  const searchBtn = document.getElementById("search-btn");
  const searchKeyword = document.getElementById("search-keyword");
  const searchCategory = document.getElementById("search-category");
  const searchPriority = document.getElementById("search-priority");

  const loginModal = document.getElementById("login-modal");
  const loginIdInput = document.getElementById("login-id");
  const loginPwInput = document.getElementById("login-password");
  const loginBtn = document.getElementById("login-btn");
  const loginError = document.getElementById("login-error");

  const registerModal = document.getElementById("register-modal");
  const registerIdInput = document.getElementById("register-id");
  const registerPwInput = document.getElementById("register-password");
  const registerPwConfirmInput = document.getElementById("register-password-confirm");
  const registerBtn = document.getElementById("register-btn");
  const registerError = document.getElementById("register-error");

  const showRegisterBtn = document.getElementById("show-register-modal-btn");
  const showLoginBtn = document.getElementById("show-login-modal-btn");

  const userDisplay = document.getElementById("user-id-display");
  const logoutBtn = document.getElementById("logout-btn");

  yearInput.value = currentYear;
  monthInput.value = currentMonth;

  showRegisterBtn.addEventListener("click", (e) => {
    e.preventDefault();
    loginModal.style.display = "none";
    registerModal.style.display = "flex";
    loginError.textContent = "";
  });

  showLoginBtn.addEventListener("click", (e) => {
    e.preventDefault();
    registerModal.style.display = "none";
    loginModal.style.display = "flex";
    registerError.textContent = "";
  });

  async function checkSessionStatus() {
    try {
      const res = await fetch("session_status.php");
      if (!res.ok) throw new Error("세션 확인 실패");
      const data = await res.json();
      if (data.loggedIn) {
        loginModal.style.display = "none";
        registerModal.style.display = "none";
        userDisplay.textContent = `현재 사용자: ${data.userId}`;
        await initAfterLogin();
      } else {
        loginModal.style.display = "flex";
      }
    } catch (e) {
      console.error(e);
      loginError.textContent = "서버와 통신 중 오류가 발생했습니다.";
      loginModal.style.display = "flex";
    }
  }

  async function handleLogin() {
    const id = loginIdInput.value.trim();
    const pw = loginPwInput.value;

    if (!id || !pw) {
      loginError.textContent = "ID와 비밀번호를 모두 입력하세요.";
      return;
    }

    try {
      const res = await fetch("login.php", {
        method: "POST",
        headers: {"Content-Type": "application/json"},
        body: JSON.stringify({id, password: pw})
      });

      const data = await res.json();
      if (!res.ok || !data.success) {
        loginError.textContent = data.message || "로그인에 실패했습니다.";
        return;
      }

      loginError.textContent = "";
      loginModal.style.display = "none";
      userDisplay.textContent = `현재 사용자: ${data.userId}`;
      await initAfterLogin();
    } catch (e) {
      console.error(e);
      loginError.textContent = "로그인 중 오류가 발생했습니다.";
    }
  }

  async function handleRegister() {
    const id = registerIdInput.value.trim();
    const password = registerPwInput.value;
    const passwordConfirm = registerPwConfirmInput.value;

    if (!id || !password || !passwordConfirm) {
        registerError.textContent = "모든 항목을 입력해야 합니다.";
        return;
    }
    if (password.length < 4) {
        registerError.textContent = "비밀번호는 4자 이상이어야 합니다.";
        return;
    }
    if (password !== passwordConfirm) {
        registerError.textContent = "비밀번호가 일치하지 않습니다.";
        return;
    }

    try {
        const res = await fetch("register.php", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ id, password, passwordConfirm })
        });

        const data = await res.json();

        if (!res.ok || !data.success) {
            registerError.textContent = data.message || "회원가입에 실패했습니다.";
            return;
        }

        alert("회원가입이 완료되었습니다. 로그인 해주세요.");
        registerError.textContent = "";
        registerIdInput.value = "";
        registerPwInput.value = "";
        registerPwConfirmInput.value = "";
        registerModal.style.display = "none";
        loginModal.style.display = "flex";

    } catch (e) {
        console.error(e);
        registerError.textContent = "회원가입 중 오류가 발생했습니다.";
    }
  }


  async function handleLogout() {
    try {
      await fetch("logout.php");
    } catch (e) {
      console.error(e);
    }
    schedules = [];
    calendarEl.innerHTML = "";
    scheduleListEl.innerHTML = "";
    userDisplay.textContent = "";
    scheduleAreaHeader.textContent = "전체 일정 목록 (날짜 오름차순)";
    loginModal.style.display = "flex";
  }

  loginBtn.addEventListener("click", handleLogin);
  registerBtn.addEventListener("click", handleRegister);
  logoutBtn.addEventListener("click", handleLogout);

  loginPwInput.addEventListener("keydown", (e) => {
    if (e.key === "Enter") handleLogin();
  });
  registerPwConfirmInput.addEventListener("keydown", (e) => {
    if (e.key === "Enter") handleRegister();
  });

  async function initAfterLogin() {
    await loadSchedulesForCalendar();
    await updateScheduleList();
    generateCalendar(currentYear, currentMonth);
  }

  async function loadSchedulesForCalendar() {
    try {
      const res = await fetch("load_schedules.php");
      if (!res.ok) {
        throw new Error("일정 로딩 실패");
      }
      const data = await res.json();
      schedules = Array.isArray(data) ? data : [];
    } catch (e) {
      console.error(e);
      schedules = [];
    }
  }

  async function updateScheduleList() {
    try {
      const res = await fetch("get_list_html.php");
      if (!res.ok) throw new Error("목록 불러오기 실패");
      const html = await res.text();
      scheduleListEl.innerHTML = html;
      scheduleAreaHeader.textContent = "전체 일정 목록 (날짜 오름차순)";
    } catch (e) {
      console.error(e);
      scheduleListEl.innerHTML = "<li>목록을 불러오는 중 오류가 발생했습니다.</li>";
    }
  }

  function generateCalendar(year, month) {
    calendarEl.innerHTML = "";

    const firstDay = new Date(year, month - 1, 1).getDay();
    const daysInMonth = new Date(year, month, 0).getDate();
    const days = ["일", "월", "화", "수", "목", "금", "토"];

    days.forEach((day) => {
      const header = document.createElement("div");
      header.className = "day-header";
      header.textContent = day;
      calendarEl.appendChild(header);
    });

    for (let i = 0; i < firstDay; i++) {
      const empty = document.createElement("div");
      empty.className = "day-cell other-month";
      calendarEl.appendChild(empty);
    }

    for (let d = 1; d <= daysInMonth; d++) {
      const dateStr = `${year}-${String(month).padStart(2, "0")}-${String(d).padStart(2, "0")}`;
      const cell = document.createElement("div");
      cell.className = "day-cell";
      cell.dataset.date = dateStr;
      cell.innerHTML = `<span>${d}</span>`;
      cell.addEventListener("click", () => openCreateModal(dateStr));
      calendarEl.appendChild(cell);
    }

    renderSchedulesOnCalendar(year, month);
  }

  function renderSchedulesOnCalendar(year, month) {
    document.querySelectorAll(".schedule-item").forEach((el) => el.remove());

    const monthStr = String(month).padStart(2, "0");
    const monthSchedules = schedules.filter((s) => s.date.startsWith(`${year}-${monthStr}`));

    // #1 [보완] 달력 일정 아이템 클릭 이벤트 추가 – 일정 클릭 시 상세 정보 모달 표시
    monthSchedules.forEach((s) => {
      const cell = calendarEl.querySelector(`[data-date='${s.date}']`);
      if (cell) {
        const item = document.createElement("div");
        item.className = "schedule-item";
        item.textContent = s.title;
        item.dataset.priority = s.priority;
        item.dataset.scheduleId = s.id;
        item.addEventListener("click", (e) => {
          e.stopPropagation();
          openDetailModal(s.id);
        });
        cell.appendChild(item);
      }
    });
  }

  // #2 [보완] 일정 상세 정보 모달 열기 함수 추가 – 일정 정보 표시 및 수정/삭제 기능 제공
  function openDetailModal(scheduleId) {
    const s = schedules.find((item) => item.id === scheduleId);
    if (!s) return;

    currentDetailScheduleId = scheduleId;
    document.getElementById("detail-date").textContent = s.date;
    document.getElementById("detail-title").textContent = s.title;
    document.getElementById("detail-content").textContent = s.content || "(내용 없음)";
    document.getElementById("detail-category").textContent = s.category;
    
    const priorityText = {
      "high": "상",
      "medium": "중",
      "low": "하"
    };
    document.getElementById("detail-priority").textContent = priorityText[s.priority] || s.priority;
    
    detailModal.style.display = "flex";
  }

  closeDetailModalBtn.addEventListener("click", () => {
    detailModal.style.display = "none";
    currentDetailScheduleId = null;
  });

  detailModal.addEventListener("click", (e) => {
    if (e.target === detailModal) {
      detailModal.style.display = "none";
      currentDetailScheduleId = null;
    }
  });

  // 상세 정보 모달에서 수정 버튼 클릭
  editScheduleBtn.addEventListener("click", () => {
    if (currentDetailScheduleId) {
      detailModal.style.display = "none";
      openEditModal(currentDetailScheduleId);
    }
  });

  // #3 [보완] 상세 정보 모달에서 삭제 버튼 클릭 이벤트 추가 – 일정 삭제 기능 구현 (원래 삭제 기능 없었음)
  deleteScheduleBtn.addEventListener("click", async () => {
    if (!currentDetailScheduleId) return;
    
    if (!confirm("정말 이 일정을 삭제하시겠습니까?")) {
      return;
    }

    try {
      const res = await fetch("delete_schedule.php", {
        method: "POST",
        headers: {"Content-Type": "application/json"},
        body: JSON.stringify({id: currentDetailScheduleId}),
      });

      const data = await res.json();
      if (!res.ok || !data.success) {
        alert(data.message || "일정 삭제에 실패했습니다.");
        return;
      }

      detailModal.style.display = "none";
      currentDetailScheduleId = null;

      await loadSchedulesForCalendar();
      await updateScheduleList();
      renderSchedulesOnCalendar(currentYear, currentMonth);
    } catch (e) {
      console.error(e);
      alert("일정 삭제 중 오류가 발생했습니다.");
    }
  });

  function openCreateModal(date) {
    modal.style.display = "flex";
    selectedDateEl.value = date;
    scheduleDateEl.value = date;
    scheduleIdEl.value = "";
    titleEl.value = "";
    contentEl.value = "";
    categoryEl.value = "업무";
    priorityEl.value = "medium";
    document.getElementById("modal-title").textContent = `${date} 일정 추가`;
  }

  // #4 [수정] 일정 수정 모달 함수 수정 – 날짜 입력 필드 추가하여 날짜 수정 가능하도록 개선
  function openEditModal(scheduleId) {
    const s = schedules.find((item) => item.id === scheduleId);
    if (!s) return;

    modal.style.display = "flex";
    selectedDateEl.value = s.date;
    scheduleDateEl.value = s.date;
    scheduleIdEl.value = s.id;
    titleEl.value = s.title;
    contentEl.value = s.content || "";
    categoryEl.value = s.category;
    priorityEl.value = s.priority;
    document.getElementById("modal-title").textContent = `${s.date} 일정 수정`;
  }

  closeModalBtn.addEventListener("click", () => {
    modal.style.display = "none";
  });

  modal.addEventListener("click", (e) => {
    if (e.target === modal)     modal.style.display = "none";
  });

  // #7 [보완] 일정 목록 클릭 이벤트 핸들러 추가 – 일정 클릭 시 상세 정보 표시, 삭제 버튼 클릭 시 삭제 기능 제공
  scheduleListEl.addEventListener("click", (e) => {
    const li = e.target.closest("li");
    if (!li) return;
    const scheduleId = li.dataset.id;
    
    if (e.target.classList.contains("edit-btn")) {
      openEditModal(scheduleId);
    } else if (e.target.classList.contains("delete-btn")) {
      if (!confirm("정말 이 일정을 삭제하시겠습니까?")) {
        return;
      }
      deleteSchedule(scheduleId);
    } else {
      openDetailModal(scheduleId);
    }
  });

  async function deleteSchedule(scheduleId) {
    try {
      const res = await fetch("delete_schedule.php", {
        method: "POST",
        headers: {"Content-Type": "application/json"},
        body: JSON.stringify({id: scheduleId}),
      });

      const data = await res.json();
      if (!res.ok || !data.success) {
        alert(data.message || "일정 삭제에 실패했습니다.");
        return;
      }

      await loadSchedulesForCalendar();
      await updateScheduleList();
      renderSchedulesOnCalendar(currentYear, currentMonth);
    } catch (e) {
      console.error(e);
      alert("일정 삭제 중 오류가 발생했습니다.");
    }
  }

  // #6 [수정] 일정 저장 함수 수정 – 날짜 입력 필드(scheduleDateEl) 추가하여 날짜 수정 가능하도록 개선
  async function saveSchedule() {
    const payload = {
      id: scheduleIdEl.value || null,
      date: scheduleDateEl.value || selectedDateEl.value,
      title: titleEl.value.trim(),
      content: contentEl.value.trim(),
      category: categoryEl.value,
      priority: priorityEl.value,
    };

    if (!payload.date || !payload.title) {
      alert("날짜와 제목은 필수 입력 항목입니다.");
      return;
    }

    try {
      const res = await fetch("save_schedule.php", {
        method: "POST",
        headers: {"Content-Type": "application/json"},
        body: JSON.stringify(payload),
      });

      const data = await res.json();
      if (!res.ok || !data.success) {
        alert(data.message || "일정 저장에 실패했습니다.");
        return;
      }

      modal.style.display = "none";

      await loadSchedulesForCalendar();
      await updateScheduleList();
      renderSchedulesOnCalendar(currentYear, currentMonth);
    } catch (e) {
      console.error(e);
      alert("일정 저장 중 오류가 발생했습니다.");
    }
  }

  saveScheduleBtn.addEventListener("click", saveSchedule);

  async function searchSchedules() {
    document.querySelectorAll(".day-cell.highlight")
      .forEach((cell) => cell.classList.remove("highlight"));

    const params = new URLSearchParams({
      keyword: searchKeyword.value.trim(),
      category: searchCategory.value,
      priority: searchPriority.value,
    });

    try {
      const res = await fetch(`search_schedules.php?${params.toString()}`);
      if (!res.ok) throw new Error("검색 실패");
      const result = await res.json();

      scheduleListEl.innerHTML = result.html;
      scheduleAreaHeader.textContent = "검색 결과";

      if (Array.isArray(result.dates)) {
        result.dates.forEach((date) => {
          const cell = calendarEl.querySelector(`[data-date='${date}']`);
          if (cell) cell.classList.add("highlight");
        });
      }

      renderSchedulesOnCalendar(currentYear, currentMonth);
    } catch (e) {
      console.error("Search failed:", e);
      scheduleListEl.innerHTML = "<li>검색 중 오류가 발생했습니다.</li>";
    }
  }

  searchBtn.addEventListener("click", searchSchedules);

  generateBtn.addEventListener("click", async () => {
    const year = parseInt(yearInput.value);
    const month = parseInt(monthInput.value);

    if (isNaN(month) || month < 1 || month > 12) {
      alert("월은 1에서 12 사이의 숫자로 입력해야 합니다.");
      monthInput.focus();
      return;
    }
    if (isNaN(year) || year < 1000) {
      alert("연도는 유효한 숫자로 입력해야 합니다.");
      yearInput.focus();
      return;
    }

    currentYear = year;
    currentMonth = month;

    generateCalendar(currentYear, currentMonth);
    await updateScheduleList();
  });

  checkSessionStatus();
});