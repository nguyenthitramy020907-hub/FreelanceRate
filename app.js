const STORAGE_KEYS = {
  userItems: "codepulse_real_user_items_v1",
  stats: "codepulse_real_stats_v1",
  owned: "codepulse_real_owned_v1",
  logs: "codepulse_real_logs_v1"
};

let ghItems = [];
let userItems = JSON.parse(localStorage.getItem(STORAGE_KEYS.userItems)) || [];
let stats = JSON.parse(localStorage.getItem(STORAGE_KEYS.stats)) || { actions: 0, gross: 0 };
let ownedIds = JSON.parse(localStorage.getItem(STORAGE_KEYS.owned)) || [];
let logs = JSON.parse(localStorage.getItem(STORAGE_KEYS.logs)) || [];
let activeTier = "all";

function saveAll() {
  localStorage.setItem(STORAGE_KEYS.userItems, JSON.stringify(userItems));
  localStorage.setItem(STORAGE_KEYS.stats, JSON.stringify(stats));
  localStorage.setItem(STORAGE_KEYS.owned, JSON.stringify(ownedIds));
  localStorage.setItem(STORAGE_KEYS.logs, JSON.stringify(logs));
}

function formatVND(n) {
  return Number(n).toLocaleString("vi-VN") + "đ";
}

function showToast(msg) {
  const el = document.getElementById("toast");
  el.textContent = msg;
  el.classList.add("show");
  clearTimeout(showToast._t);
  showToast._t = setTimeout(() => el.classList.remove("show"), 2600);
}

function appendLog(text) {
  const now = new Date().toLocaleTimeString("vi-VN", { hour12: false });
  logs.unshift(`[${now}] ${text}`);
  logs = logs.slice(0, 20);
  saveAll();
  renderLogs();
}

function renderLogs() {
  const ul = document.getElementById("activityLog");
  if (!logs.length) {
    ul.innerHTML = `<li class="empty-log">Chưa có thao tác nào trong phiên này. Hãy bấm Tải, Mua Pro hoặc Tip để ghi nhận số liệu thật.</li>`;
    return;
  }
  ul.innerHTML = logs.map(entry => `<li>${entry}</li>`).join("");
}

function allItems() {
  return [...userItems, ...ghItems];
}

function updateMetrics() {
  const platformFee = Math.round(stats.gross * 0.2);
  const creatorShare = stats.gross - platformFee;
  document.getElementById("mTotal").textContent = allItems().length;
  document.getElementById("mActions").textContent = stats.actions;
  document.getElementById("mGross").textContent = formatVND(stats.gross);
  document.getElementById("mSplit").textContent = `${formatVND(platformFee)} / ${formatVND(creatorShare)}`;
}

async function fetchRealGitHubRepos() {
  const rawQuery = document.getElementById("ghQuery").value.trim() || "algorithms";
  const statusEl = document.getElementById("syncStatus");
  statusEl.textContent = "Đang gọi GitHub API...";

  try {
    const res = await fetch(`https://api.github.com/search/repositories?q=${encodeURIComponent(rawQuery)}&sort=stars&per_page=6`);
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const data = await res.json();

    const samplePrices = [0, 25000, 0, 35000, 0, 20000];
    ghItems = (data.items || []).map((repo, idx) => ({
      id: `gh-${repo.id}`,
      title: repo.full_name,
      author: repo.owner?.login || "GitHub",
      lang: repo.language || "Open Source",
      stars: repo.stargazers_count || 0,
      price: samplePrices[idx] ?? 0,
      url: repo.html_url,
      desc: repo.description || "Kho mã nguồn mở công khai trên GitHub."
    }));

    statusEl.textContent = `Đã đồng bộ ${ghItems.length} repo thật từ GitHub`;
    renderList();
    showToast("Đã cập nhật dữ liệu repo thật từ GitHub API");
  } catch (err) {
    statusEl.textContent = "Không gọi được GitHub API (giới hạn rate-limit hoặc mất mạng)";
    showToast("Lỗi kết nối GitHub API — vẫn dùng được tài nguyên tự tạo");
    renderList();
  }
}

function setTier(tier, btn) {
  activeTier = tier;
  document.querySelectorAll(".tab").forEach(b => b.classList.remove("active"));
  btn.classList.add("active");
  renderList();
}

function renderList() {
  const q = document.getElementById("searchBox").value.trim().toLowerCase();
  const grid = document.getElementById("catalogGrid");

  const list = allItems().filter(item => {
    const matchesQuery =
      !q ||
      item.title.toLowerCase().includes(q) ||
      item.author.toLowerCase().includes(q) ||
      item.lang.toLowerCase().includes(q) ||
      item.desc.toLowerCase().includes(q);

    if (activeTier === "free") return matchesQuery && item.price === 0;
    if (activeTier === "pro") return matchesQuery && item.price > 0;
    return matchesQuery;
  });

  grid.innerHTML = list.map(item => {
    const isFree = item.price === 0;
    const isUnlocked = ownedIds.includes(item.id);

    return `
      <article class="item-card">
        <div>
          <div class="item-top">
            <span class="tag">${item.lang}</span>
            <span class="tag ${isFree ? "badge-free" : "badge-pro"}">
              ${isFree ? "Miễn phí" : formatVND(item.price)}
            </span>
          </div>
          <h3 class="item-title">${item.title}</h3>
          <p class="item-desc">${item.desc}</p>
          <div class="item-meta">
            <span>@${item.author}</span>
            <span>★ ${item.stars ?? "Creator"}</span>
          </div>
        </div>

        <div class="item-actions">
          ${
            isFree || isUnlocked
              ? `<a class="btn btn-success btn-main" href="${item.url}" target="_blank" rel="noopener" onclick="recordDownload('${item.id}', '${item.title.replace(/'/g, "")}')">Mở nguồn thật</a>`
              : `<button class="btn btn-primary btn-main" onclick="unlockPro('${item.id}', '${item.title.replace(/'/g, "")}', ${item.price})">Mở khóa Pro (${formatVND(item.price)})</button>`
          }
          <button class="btn btn-secondary" onclick="tipCreator('${item.author.replace(/'/g, "")}', 10000)">Tip 10k</button>
        </div>
      </article>
    `;
  }).join("");

  updateMetrics();
}

function recordDownload(id, title) {
  stats.actions += 1;
  saveAll();
  updateMetrics();
  appendLog(`Truy cập/tải tài nguyên "${title}" (ID: ${id})`);
}

function unlockPro(id, title, price) {
  stats.actions += 1;
  stats.gross += price;
  if (!ownedIds.includes(id)) ownedIds.push(id);
  saveAll();
  renderList();
  appendLog(`Mở khóa Pro "${title}" — ${formatVND(price)} (Sàn 20%: ${formatVND(price * 0.2)}, Tác giả 80%: ${formatVND(price * 0.8)})`);
  showToast(`Đã mở khóa "${title}"`);
}

function tipCreator(author, amount) {
  stats.actions += 1;
  stats.gross += amount;
  saveAll();
  updateMetrics();
  appendLog(`Tip ${formatVND(amount)} cho @${author} (Sàn 20%: ${formatVND(amount * 0.2)}, Tác giả 80%: ${formatVND(amount * 0.8)})`);
  showToast(`Đã ghi nhận Tip ${formatVND(amount)} cho @${author}`);
}

function openModal() {
  document.getElementById("uploadModal").classList.add("open");
}

function closeModal() {
  document.getElementById("uploadModal").classList.remove("open");
}

function addUserResource(e) {
  e.preventDefault();
  const title = document.getElementById("uTitle").value.trim();
  const author = document.getElementById("uAuthor").value.trim();
  const lang = document.getElementById("uLang").value.trim() || "General";
  const price = Math.max(0, Number(document.getElementById("uPrice").value) || 0);
  const url = document.getElementById("uUrl").value.trim() || "https://github.com";
  const desc = document.getElementById("uDesc").value.trim();

  const created = {
    id: `user-${Date.now()}`,
    title,
    author,
    lang,
    stars: null,
    price,
    url,
    desc
  };

  userItems.unshift(created);
  saveAll();
  e.target.reset();
  closeModal();
  renderList();
  appendLog(`Creator @${author} đăng mới "${title}" (${price === 0 ? "Miễn phí" : formatVND(price)})`);
  showToast("Đã thêm tài nguyên mới");
}

function exportReportJSON() {
  const payload = {
    exportedAt: new Date().toISOString(),
    businessModel: "Two-sided Platform + Freemium",
    revenueSplit: { platform: 0.2, creator: 0.8 },
    stats,
    platformFee: Math.round(stats.gross * 0.2),
    creatorShare: stats.gross - Math.round(stats.gross * 0.2),
    userCreatedResources: userItems,
    logs
  };
  const blob = new Blob([JSON.stringify(payload, null, 2)], { type: "application/json" });
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = "codepulse-kinh-te-so-report.json";
  a.click();
  URL.revokeObjectURL(a.href);
  showToast("Đã xuất file báo cáo JSON thực tế");
}

function resetSessionData() {
  stats = { actions: 0, gross: 0 };
  ownedIds = [];
  logs = [];
  userItems = [];
  saveAll();
  renderList();
  renderLogs();
  showToast("Đã đưa toàn bộ số liệu về 0");
}

renderLogs();
fetchRealGitHubRepos();
