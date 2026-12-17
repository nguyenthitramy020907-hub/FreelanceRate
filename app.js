const HISTORY_KEY = "freelancerate_history_v1";
const PAGE_UNIT_PRICE = 250000;
const MAX_PAGES = 30;
// ĐIỀN SỐ ZALO CỦA NHÓM vào giữa hai dấu nháy, ví dụ "09xxxxxxxx"
const ZALO_PHONE = "";

let history = JSON.parse(localStorage.getItem(HISTORY_KEY)) || [];

function formatVND(num) {
  return Math.round(num).toLocaleString("vi-VN") + " đ";
}

function showToast(msg) {
  const el = document.getElementById("toast");
  el.textContent = msg;
  el.classList.add("show");
  clearTimeout(showToast._t);
  showToast._t = setTimeout(() => el.classList.remove("show"), 2200);
}

function escapeHTML(text) {
  const el = document.createElement("div");
  el.textContent = text;
  return el.innerHTML;
}

function fixPages() {
  const input = document.getElementById("pages");
  input.value = getQuoteData().pages;
  calculate();
}

function contactZalo() {
  if (!ZALO_PHONE) return showToast("Chưa cài đặt số Zalo liên hệ");
  const text = document.getElementById("quotePreview").textContent;
  window.open("https://zalo.me/" + ZALO_PHONE, "_blank");
  navigator.clipboard.writeText(text)
    .then(() => showToast("Đã sao chép báo giá, hãy dán vào Zalo"))
    .catch(() => showToast("Hãy sao chép báo giá rồi gửi qua Zalo"));
}

function getQuoteData() {
  const clientName = document.getElementById("clientName").value.trim() || "Dự án chưa đặt tên";
  const typeSelect = document.getElementById("projectType");
  const selectedOption = typeSelect.options[typeSelect.selectedIndex];

  const typeLabel = selectedOption.textContent.split(" (")[0];
  const basePrice = Number(selectedOption.dataset.price);
  const baseDays = Number(selectedOption.dataset.days);

  const pages = Math.min(MAX_PAGES, Math.max(1, parseInt(document.getElementById("pages").value, 10) || 1));
  const extraPages = Math.max(0, pages - 1);
  const pagesPrice = extraPages * PAGE_UNIT_PRICE;
  const pagesDays = Math.floor(extraPages / 2);

  const addons = Array.from(document.querySelectorAll(".addon:checked")).map(el => ({
    name: el.dataset.name,
    price: Number(el.dataset.price),
    days: Number(el.dataset.days)
  }));

  const addonsPrice = addons.reduce((s, a) => s + a.price, 0);
  const addonsDays = addons.reduce((s, a) => s + a.days, 0);

  const urgencySelect = document.getElementById("urgency");
  const urgencyMultiplier = Number(urgencySelect.value);
  const urgencyLabel = urgencySelect.options[urgencySelect.selectedIndex].textContent;

  const subtotal = basePrice + pagesPrice + addonsPrice;
  const totalPrice = subtotal * urgencyMultiplier;
  const rawDays = baseDays + pagesDays + addonsDays;
  const totalDays = Math.max(2, Math.ceil(rawDays / (urgencyMultiplier === 1 ? 1 : urgencyMultiplier)));

  return {
    clientName,
    typeLabel,
    pages,
    urgencyLabel,
    urgencyMultiplier,
    subtotal,
    totalPrice,
    totalDays,
    addons
  };
}

function calculate() {
  const q = getQuoteData();

  document.getElementById("totalPrice").textContent = formatVND(q.totalPrice);
  document.getElementById("priceBreakdown").textContent =
    q.urgencyMultiplier > 1
      ? `Tạm tính ${formatVND(q.subtotal)} × hệ số ${q.urgencyMultiplier}`
      : `Bao gồm ${q.pages} trang & ${q.addons.length} tính năng`;

  document.getElementById("totalDays").textContent = `${q.totalDays} ngày`;
  document.getElementById("urgencyNote").textContent = q.urgencyLabel;

  const addonLines = q.addons.length
    ? q.addons.map(a => `- ${a.name}: +${formatVND(a.price)}`).join("\n")
    : "- Không có tính năng bổ sung";

  const previewText = [
    `BÁO GIÁ DỰ ÁN: ${q.clientName}`,
    `Loại sản phẩm: ${q.typeLabel}`,
    `Số trang / màn hình: ${q.pages}`,
    `Tiến độ: ${q.urgencyLabel}`,
    `Tính năng kèm theo:`,
    addonLines,
    `--------------------------------`,
    `TỔNG CHI PHÍ ƯỚC TÍNH: ${formatVND(q.totalPrice)}`,
    `THỜI GIAN DỰ KIẾN: ${q.totalDays} ngày làm việc`
  ].join("\n");

  document.getElementById("quotePreview").textContent = previewText;
}

function copyQuote() {
  const text = document.getElementById("quotePreview").textContent;
  navigator.clipboard.writeText(text)
    .then(() => showToast("Đã sao chép bản báo giá"))
    .catch(() => showToast("Không thể sao chép tự động"));
}

function saveQuote() {
  const q = getQuoteData();
  history.unshift({
    id: Date.now(),
    clientName: q.clientName,
    typeLabel: q.typeLabel,
    totalPrice: q.totalPrice,
    totalDays: q.totalDays,
    createdAt: new Date().toLocaleDateString("vi-VN")
  });
  localStorage.setItem(HISTORY_KEY, JSON.stringify(history));
  renderHistory();
  showToast("Đã lưu báo giá vào lịch sử");
}

function deleteQuote(id) {
  history = history.filter(item => item.id !== id);
  localStorage.setItem(HISTORY_KEY, JSON.stringify(history));
  renderHistory();
}

function clearHistory() {
  if (!history.length) return;
  if (!confirm("Xóa toàn bộ lịch sử báo giá?")) return;
  history = [];
  localStorage.setItem(HISTORY_KEY, JSON.stringify(history));
  renderHistory();
  showToast("Đã xóa lịch sử báo giá");
}

function renderHistory() {
  const list = document.getElementById("historyList");
  document.getElementById("historyCount").textContent = `${history.length} bản`;

  if (!history.length) {
    list.innerHTML = `<p class="empty">Chưa có báo giá nào được lưu.</p>`;
    return;
  }

  list.innerHTML = history.map(item => `
    <div class="history-item">
      <div>
        <strong>${escapeHTML(item.clientName)}</strong>
        <div class="history-meta">${item.typeLabel} • ${item.totalDays} ngày • ${item.createdAt}</div>
      </div>
      <div style="display:flex;align-items:center;gap:10px;">
        <span class="mono accent">${formatVND(item.totalPrice)}</span>
        <button class="del-btn" onclick="deleteQuote(${item.id})" title="Xóa">✕</button>
      </div>
    </div>
  `).join("");
}

calculate();
renderHistory();
