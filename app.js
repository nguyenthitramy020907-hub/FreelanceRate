const defaultItems = [
  { id: 1, title: "Bộ bài tập C++ OOP có lời giải", author: "Minh Tuấn", category: "C++", price: 0, desc: "Tổng hợp 20 bài thực hành Class, Kế thừa, Đa hình cơ bản." },
  { id: 2, title: "Source code quản lý sinh viên (CTDL)", author: "Trà My", category: "CTDL", price: 35000, desc: "Cài đặt đầy đủ danh sách liên kết, sắp xếp & tìm kiếm." },
  { id: 3, title: "Cheatsheet câu lệnh SQL cơ bản", author: "Hoàng Nam", category: "CSDL", price: 0, desc: "Bảng tra nhanh SELECT, JOIN, GROUP BY cho bài kiểm tra." },
  { id: 4, title: "Template Web Portfolio HTML/CSS", author: "Lan Anh", category: "Web", price: 25000, desc: "Giao diện tối giản chuẩn responsive, dễ sửa thông tin." },
  { id: 5, title: "Mini project Python xử lý file CSV", author: "Gia Bảo", category: "Python", price: 0, desc: "Script đọc, lọc và xuất thống kê dữ liệu tự động." },
  { id: 6, title: "Bộ slide mẫu thuyết trình môn Kinh tế số", author: "Nhóm 25CT1", category: "Web", price: 20000, desc: "Bố cục sạch đẹp, có sẵn khung phân tích mô hình kinh doanh." }
];

let items = JSON.parse(localStorage.getItem("unidev_items")) || defaultItems;
let stats = JSON.parse(localStorage.getItem("unidev_stats")) || { sales: 0, totalRevenue: 0 };
let ownedIds = JSON.parse(localStorage.getItem("unidev_owned")) || [];
let currentFilter = "all";

function saveState() {
  localStorage.setItem("unidev_items", JSON.stringify(items));
  localStorage.setItem("unidev_stats", JSON.stringify(stats));
  localStorage.setItem("unidev_owned", JSON.stringify(ownedIds));
}

function formatMoney(num) {
  return num.toLocaleString("vi-VN") + "đ";
}

function showToast(msg) {
  const el = document.getElementById("toast");
  el.textContent = msg;
  el.classList.add("show");
  setTimeout(() => el.classList.remove("show"), 2600);
}

function updateDashboard() {
  const platformFee = Math.round(stats.totalRevenue * 0.2);
  const creatorEarn = stats.totalRevenue - platformFee;
  document.getElementById("stat-total").textContent = items.length;
  document.getElementById("stat-sales").textContent = stats.sales;
  document.getElementById("stat-platform").textContent = formatMoney(platformFee);
  document.getElementById("stat-creator").textContent = formatMoney(creatorEarn);
}

function setFilter(type, btn) {
  currentFilter = type;
  document.querySelectorAll(".filter-btn").forEach(b => b.classList.remove("active"));
  btn.classList.add("active");
  renderItems();
}

function renderItems() {
  const query = document.getElementById("searchInput").value.toLowerCase();
  const grid = document.getElementById("resourceGrid");

  const filtered = items.filter(item => {
    const matchText = item.title.toLowerCase().includes(query) || item.category.toLowerCase().includes(query) || item.author.toLowerCase().includes(query);
    if (currentFilter === "free") return matchText && item.price === 0;
    if (currentFilter === "pro") return matchText && item.price > 0;
    return matchText;
  });

  grid.innerHTML = filtered.map(item => {
    const isFree = item.price === 0;
    const isOwned = ownedIds.includes(item.id);
    return `
      <div class="card">
        <div>
          <div class="card-top">
            <span class="cat-tag">${item.category}</span>
            <span class="price-tag ${isFree ? 'price-free' : 'price-pro'}">${isFree ? 'Miễn phí' : formatMoney(item.price)}</span>
          </div>
          <h3>${item.title}</h3>
          <p>${item.desc}</p>
          <div class="author">Tác giả: <strong>${item.author}</strong></div>
        </div>
        <div class="card-actions">
          ${isOwned 
            ? `<button class="btn btn-success btn-flex" onclick="showToast('Đang tải tài nguyên: ${item.title}')">Đã sở hữu • Tải lại</button>`
            : `<button class="btn btn-primary btn-flex" onclick="buyOrDownload(${item.id})">${isFree ? 'Tải miễn phí' : 'Mua Pro (' + formatMoney(item.price) + ')'}</button>`
          }
          <button class="btn btn-outline" onclick="donateAuthor(${item.id})">Tip 10k</button>
        </div>
      </div>
    `;
  }).join("");

  updateDashboard();
}

function buyOrDownload(id) {
  const item = items.find(i => i.id === id);
  if (!item) return;
  stats.sales += 1;
  if (item.price > 0) {
    stats.totalRevenue += item.price;
    ownedIds.push(id);
    showToast(`Mua thành công! Sàn thu 20% (${formatMoney(item.price * 0.2)}), tác giả nhận 80%.`);
  } else {
    ownedIds.push(id);
    showToast(`Đã tải miễn phí "${item.title}"!`);
  }
  saveState();
  renderItems();
}

function donateAuthor(id) {
  const item = items.find(i => i.id === id);
  if (!item) return;
  stats.sales += 1;
  stats.totalRevenue += 10000;
  saveState();
  updateDashboard();
  showToast(`Đã ủng hộ 10.000đ cho tác giả ${item.author}!`);
}

function openUploadModal() { document.getElementById("uploadModal").classList.add("open"); }
function closeUploadModal() { document.getElementById("uploadModal").classList.remove("open"); }

function handleUpload(e) {
  e.preventDefault();
  const newItem = {
    id: Date.now(),
    title: document.getElementById("newTitle").value,
    author: document.getElementById("newAuthor").value,
    category: document.getElementById("newCategory").value,
    price: Number(document.getElementById("newPrice").value) || 0,
    desc: document.getElementById("newDesc").value
  };
  items.unshift(newItem);
  saveState();
  e.target.reset();
  closeUploadModal();
  renderItems();
  showToast("Đã đăng tài nguyên mới lên sàn!");
}

renderItems();
