const STORAGE_KEY = "dau_gpa_courses_v4";
const TARGET_KEY = "dau_gpa_target_v4";
const SCALE_KEY = "dau_gpa_scale_v4";

let courses = JSON.parse(localStorage.getItem(STORAGE_KEY)) || [];
let targetConfig = JSON.parse(localStorage.getItem(TARGET_KEY)) || { targetGpa: 3.2, plannedCredits: 130 };
let scaleMode = localStorage.getItem(SCALE_KEY) || "standard";

document.getElementById("targetGpa").value = targetConfig.targetGpa;
document.getElementById("plannedCredits").value = targetConfig.plannedCredits;
document.getElementById("scaleMode").value = scaleMode;

function showToast(msg) {
  const el = document.getElementById("toast");
  el.textContent = msg;
  el.classList.add("show");
  clearTimeout(showToast._t);
  showToast._t = setTimeout(() => el.classList.remove("show"), 2200);
}

function convertScore(s10, mode = scaleMode) {
  const s = Number(s10);
  if (mode === "plus") {
    if (s >= 8.5) return { gpa4: 4.0, letter: "A" };
    if (s >= 8.0) return { gpa4: 3.5, letter: "B+" };
    if (s >= 7.0) return { gpa4: 3.0, letter: "B" };
    if (s >= 6.5) return { gpa4: 2.5, letter: "C+" };
    if (s >= 5.5) return { gpa4: 2.0, letter: "C" };
    if (s >= 5.0) return { gpa4: 1.5, letter: "D+" };
    if (s >= 4.0) return { gpa4: 1.0, letter: "D" };
    return { gpa4: 0.0, letter: "F" };
  }

  // Mặc định: khung quy đổi chuẩn 4 mức (8.5 / 7.0 / 5.5 / 4.0)
  if (s >= 8.5) return { gpa4: 4.0, letter: "A" };
  if (s >= 7.0) return { gpa4: 3.0, letter: "B" };
  if (s >= 5.5) return { gpa4: 2.0, letter: "C" };
  if (s >= 4.0) return { gpa4: 1.0, letter: "D" };
  return { gpa4: 0.0, letter: "F" };
}

function getRank(gpa4, hasCourses) {
  if (!hasCourses) return "Chưa có học phần nào";
  if (gpa4 >= 3.6) return "Xếp loại: Xuất sắc";
  if (gpa4 >= 3.2) return "Xếp loại: Giỏi";
  if (gpa4 >= 2.5) return "Xếp loại: Khá";
  if (gpa4 >= 2.0) return "Xếp loại: Trung bình";
  return "Cần cải thiện điểm số";
}

function saveCourses() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(courses));
}

function toggleScoreInputs() {
  const mode = document.getElementById("inputMode").value;
  const directBox = document.getElementById("directBox");
  const partsBox = document.getElementById("partsBox");
  const score10Input = document.getElementById("score10");

  if (mode === "parts") {
    directBox.classList.add("hidden");
    partsBox.classList.remove("hidden");
    score10Input.required = false;
    syncCalculatedScore();
  } else {
    directBox.classList.remove("hidden");
    partsBox.classList.add("hidden");
    score10Input.required = true;
  }
}

function syncCalculatedScore() {
  const wP = Number(document.getElementById("wProcess").value) || 0;
  const wM = Number(document.getElementById("wMid").value) || 0;
  const wF = Number(document.getElementById("wFinal").value) || 0;
  const sP = Number(document.getElementById("sProcess").value) || 0;
  const sM = Number(document.getElementById("sMid").value) || 0;
  const sF = Number(document.getElementById("sFinal").value) || 0;

  const weightSum = wP + wM + wF;
  const previewEl = document.getElementById("partsPreview");

  if (weightSum <= 0) {
    previewEl.textContent = "Cảnh báo: Tổng trọng số phải lớn hơn 0%";
    return 0;
  }

  const raw10 = (wP * sP + wM * sM + wF * sF) / weightSum;
  const rounded10 = Math.round(raw10 * 10) / 10;
  const warn = weightSum !== 100 ? ` [Cảnh báo: tổng trọng số ${weightSum}% khác 100%]` : "";
  previewEl.textContent = `Trọng số ${weightSum}% → Điểm hệ 10: ${rounded10.toFixed(1)}${warn}`;
  return rounded10;
}

function recalculateAllCourses() {
  scaleMode = document.getElementById("scaleMode").value;
  localStorage.setItem(SCALE_KEY, scaleMode);
  courses = courses.map(c => {
    const conv = convertScore(c.score10, scaleMode);
    return { ...c, gpa4: conv.gpa4, letter: conv.letter };
  });
  saveCourses();
  render();
  showToast("Đã cập nhật khung quy đổi thang 4");
}

function addCourse(e) {
  e.preventDefault();
  const name = document.getElementById("courseName").value.trim();
  const credits = Math.max(1, parseInt(document.getElementById("credits").value, 10) || 1);
  const mode = document.getElementById("inputMode").value;

  let score10 = 0;
  if (mode === "parts") {
    score10 = syncCalculatedScore();
  } else {
    score10 = Math.min(10, Math.max(0, parseFloat(document.getElementById("score10").value) || 0));
  }

  score10 = Math.min(10, Math.max(0, Math.round(score10 * 10) / 10));
  if (!name) return;

  const { gpa4, letter } = convertScore(score10, scaleMode);
  courses.push({
    id: Date.now() + Math.random(),
    name,
    credits,
    score10,
    gpa4,
    letter
  });

  saveCourses();
  e.target.reset();
  document.getElementById("credits").value = 3;
  document.getElementById("inputMode").value = "direct";
  toggleScoreInputs();
  document.getElementById("courseName").focus();
  render();
  showToast(`Đã thêm "${name}"`);
}

function removeCourse(id) {
  courses = courses.filter(c => c.id !== id);
  saveCourses();
  render();
  showToast("Đã xóa học phần");
}

function clearAllCourses() {
  if (!courses.length) return;
  courses = [];
  saveCourses();
  render();
  showToast("Đã xóa toàn bộ học phần");
}

function getCurrentTotals() {
  const totalCredits = courses.reduce((sum, c) => sum + c.credits, 0);
  const weighted10 = courses.reduce((sum, c) => sum + c.score10 * c.credits, 0);
  const weighted4 = courses.reduce((sum, c) => sum + c.gpa4 * c.credits, 0);
  return {
    totalCredits,
    weighted10,
    weighted4,
    avg10: totalCredits > 0 ? weighted10 / totalCredits : 0,
    avg4: totalCredits > 0 ? weighted4 / totalCredits : 0
  };
}

function runSimulation() {
  const simEl = document.getElementById("simResult");
  const rawScore = document.getElementById("simScore10").value;
  if (rawScore === "") {
    simEl.textContent = "Nhập điểm dự kiến để xem thử GPA mới.";
    return;
  }

  const simCredits = Math.max(1, parseInt(document.getElementById("simCredits").value, 10) || 1);
  const simScore10 = Math.min(10, Math.max(0, parseFloat(rawScore) || 0));
  const simConv = convertScore(simScore10, scaleMode);

  const cur = getCurrentTotals();
  const nextCredits = cur.totalCredits + simCredits;
  const nextGpa4 = (cur.weighted4 + simConv.gpa4 * simCredits) / nextCredits;
  const diff = Number(nextGpa4.toFixed(2)) - Number(cur.avg4.toFixed(2));
  const sign = diff > 0 ? "+" : "";

  simEl.textContent = `Môn thử (${simConv.letter} / ${simConv.gpa4.toFixed(1)}) → GPA mới: ${nextGpa4.toFixed(2)} (${sign}${diff.toFixed(2)})`;
}

function renderAlerts(totalCredits, weighted4, avg4, targetGpa, plannedCredits) {
  const banner = document.getElementById("alertBanner");
  const titleEl = document.getElementById("alertTitle");
  const listEl = document.getElementById("alertList");

  const failCourses = courses.filter(c => c.score10 < 4.0);
  const lowCourses = courses.filter(c => c.score10 >= 4.0 && c.score10 < 5.5);

  const warnings = [];
  let severity = "info";

  if (failCourses.length > 0) {
    severity = "danger";
    warnings.push(`Điểm dưới 4.0 (nguy cơ không đạt/học lại): ${failCourses.map(c => `${c.name} (${c.score10.toFixed(1)})`).join(", ")}.`);
  }

  if (lowCourses.length > 0) {
    if (severity !== "danger") severity = "warn";
    warnings.push(`Điểm thấp (4.0–5.4) kéo GPA xuống: ${lowCourses.map(c => `${c.name} (${c.score10.toFixed(1)})`).join(", ")}.`);
  }

  if (totalCredits > 0) {
    const remainingCredits = plannedCredits - totalCredits;
    if (remainingCredits > 0) {
      const neededAvg4 = (targetGpa * plannedCredits - weighted4) / remainingCredits;
      if (neededAvg4 > 4.0) {
        severity = "danger";
        warnings.push(`Mục tiêu GPA ${targetGpa.toFixed(2)} đòi hỏi trung bình ${neededAvg4.toFixed(2)}/4.0 ở ${remainingCredits} TC còn lại (vượt thang 4.0). Hãy điều chỉnh mục tiêu hoặc tổng tín chỉ dự kiến.`);
      } else if (neededAvg4 >= 3.5) {
        if (severity !== "danger") severity = "warn";
        warnings.push(`Cần đạt trung bình >= ${neededAvg4.toFixed(2)}/4.0 ở ${remainingCredits} TC còn lại để giữ mục tiêu ${targetGpa.toFixed(2)}.`);
      }
    } else if (avg4 < targetGpa) {
      if (severity !== "danger") severity = "warn";
      warnings.push(`Đã chạm/vượt ${plannedCredits} TC dự kiến nhưng GPA hiện tại (${avg4.toFixed(2)}) vẫn thấp hơn mục tiêu (${targetGpa.toFixed(2)}).`);
    }
  }

  banner.className = `alert-panel alert-${severity}`;

  if (warnings.length === 0) {
    titleEl.textContent = "Trạng thái học tập: An toàn / Chưa phát hiện cảnh báo";
    listEl.innerHTML = totalCredits === 0
      ? `<li>Nhập học phần vào bảng bên trái để hệ thống tự động rà soát điểm yếu và tính lộ trình GPA mục tiêu.</li>`
      : `<li>Tất cả ${courses.length} học phần đã nhập đều trên ngưỡng điểm thấp và mục tiêu GPA đang nằm trong tầm kiểm soát.</li>`;
    return;
  }

  titleEl.textContent = severity === "danger"
    ? `Cảnh báo mức cao (${warnings.length} vấn đề cần chú ý)`
    : `Lưu ý cần theo dõi (${warnings.length} điểm cần lưu ý)`;
  listEl.innerHTML = warnings.map(w => `<li>${w}</li>`).join("");
}

function recalculate() {
  const targetGpa = Math.min(4, Math.max(0, parseFloat(document.getElementById("targetGpa").value) || 0));
  const plannedCredits = Math.max(1, parseInt(document.getElementById("plannedCredits").value, 10) || 1);
  targetConfig = { targetGpa, plannedCredits };
  localStorage.setItem(TARGET_KEY, JSON.stringify(targetConfig));

  const { totalCredits, weighted4, avg10, avg4 } = getCurrentTotals();

  document.getElementById("gpa4").textContent = avg4.toFixed(2);
  document.getElementById("gpa10").textContent = avg10.toFixed(2);
  document.getElementById("totalCredits").textContent = `${totalCredits} tín chỉ đã nhập`;
  document.getElementById("rankLabel").textContent = getRank(avg4, totalCredits > 0);

  const forecastEl = document.getElementById("forecastText");
  if (totalCredits === 0) {
    forecastEl.textContent = "Nhập môn để xem dự báo";
  } else {
    const remainingCredits = plannedCredits - totalCredits;
    if (remainingCredits <= 0) {
      forecastEl.textContent = avg4 >= targetGpa
        ? "Đã đạt GPA mục tiêu trên tổng tín chỉ đã nhập"
        : "Chưa đạt GPA mục tiêu trên tổng tín chỉ đã nhập";
    } else {
      const neededAvg4 = (targetGpa * plannedCredits - weighted4) / remainingCredits;
      if (neededAvg4 <= 0) {
        forecastEl.textContent = `Đã đạt mục tiêu! ${remainingCredits} TC còn lại không cần áp lực tăng điểm`;
      } else if (neededAvg4 > 4.0) {
        forecastEl.textContent = `Cần GPA ${neededAvg4.toFixed(2)} ở ${remainingCredits} TC còn lại (vượt thang 4.0)`;
      } else {
        forecastEl.textContent = `Cần đạt GPA >= ${neededAvg4.toFixed(2)} ở ${remainingCredits} TC còn lại`;
      }
    }
  }

  renderAlerts(totalCredits, weighted4, avg4, targetGpa, plannedCredits);
  runSimulation();
}

function render() {
  const tbody = document.getElementById("courseBody");
  document.getElementById("courseCount").textContent = `${courses.length} học phần`;

  if (!courses.length) {
    tbody.innerHTML = `<tr><td colspan="6" class="empty">Chưa có học phần nào. Hãy nhập học phần đầu tiên ở cột bên trái.</td></tr>`;
  } else {
    tbody.innerHTML = courses.map(c => {
      const scoreClass = c.score10 < 4.0 ? "score-fail" : (c.score10 < 5.5 ? "score-low" : "");
      return `
        <tr>
          <td>${c.name}</td>
          <td class="mono">${c.credits}</td>
          <td class="mono ${scoreClass}">${c.score10.toFixed(1)}</td>
          <td class="mono">${c.gpa4.toFixed(1)}</td>
          <td class="mono">${c.letter}</td>
          <td><button class="del-btn" title="Xóa" onclick="removeCourse(${c.id})">✕</button></td>
        </tr>
      `;
    }).join("");
  }

  recalculate();
}

function exportCSV() {
  if (!courses.length) {
    showToast("Chưa có dữ liệu để xuất");
    return;
  }
  const header = "HocPhan,TinChi,DiemHe10,DiemHe4,DiemChu";
  const rows = courses.map(c => `"${c.name.replace(/"/g, '""')}",${c.credits},${c.score10},${c.gpa4},${c.letter}`);
  const csv = "\uFEFF" + [header, ...rows].join("\n");
  const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = "dau-bang-diem-gpa.csv";
  a.click();
  URL.revokeObjectURL(a.href);
  showToast("Đã xuất file dau-bang-diem-gpa.csv");
}

render();
