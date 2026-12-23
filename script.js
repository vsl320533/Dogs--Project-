const guides = [
  {
    title: "ទឹកស្អាត និងរបបអាហារ",
    category: "food",
    tag: "អាហារ & ទឹក",
    desc: "ផ្តល់ទឹកស្អាតជានិច្ច និងបែងចែកពេលផ្តល់ចំណីឱ្យទៀងទាត់។ ជៀសវាងឆ្អឹងតូចៗដែលងាយជាប់បំពង់ក និងអាហារប្រៃខ្លាំង។"
  },
  {
    title: "វ៉ាក់សាំង និងការទម្លាក់ព្រូន",
    category: "health",
    tag: "សុខភាព",
    desc: "កត់ត្រាកាលវិភាគចាក់វ៉ាក់សាំងការពារជំងឺឆ្កែឆ្កួត (Rabies) និងពិនិត្យចៃ/កៃ/ប៉ារ៉ាស៊ីតជាប្រចាំ ជាពិសេសពេលចិញ្ចឹមច្រើនក្បាល។"
  },
  {
    title: "ការគ្រប់គ្រងហ្វូង និងរបងសុវត្ថិភាព",
    category: "safety",
    tag: "សុវត្ថិភាព & របង",
    desc: "ពិនិត្យរបងសំណាញ់ និងកន្លែងជ្រកកោនពីភ្លៀង/ក្តៅ។ បំបែកឆ្កែដែលមានអាកប្បកិរិយាឈ្លានពាន ឬកំពុងឈឺ។"
  },
  {
    title: "អនាម័យទីធ្លា និងការការពារសត្វតូចៗ",
    category: "safety",
    tag: "សុវត្ថិភាព & របង",
    desc: "សម្អាតលាមក និងកាកសំណល់ជាប្រចាំ ព្រមទាំងការពារកុំឱ្យហ្វូងឆ្កែរត់ចូលកាត់បំផ្លាញសត្វបក្សី/មាន់ទា ឬសត្វនៅជិតខាង។"
  }
];

const dailyTasks = [
  "ពិនិត្យទឹកស្អាត និងចានចំណីគ្រប់កន្លែង",
  "សង្កេតអាកប្បកិរិយា (មានក្បាលណាអស់កម្លាំង ឬឈ្លានពានទេ)",
  "ពិនិត្យរបងសំណាញ់ និងច្រកចេញចូល",
  "សម្អាតទីធ្លាជុំវិញកន្លែងស្នាក់នៅ",
  "កត់ត្រាការផ្តល់ថ្នាំ ឬវ៉ាក់សាំង (បើមាន)"
];

const baseMediaItems = [
  {
    type: "image",
    src: "assets/water-food.jpg",
    caption: "ការរៀបចំទឹកស្អាត និងចានចំណីឱ្យស្អាត"
  },
  {
    type: "image",
    src: "assets/fence-check.jpg",
    caption: "ពិនិត្យរបងសំណាញ់ និងទីជម្រកសម្រាប់ហ្វូងឆ្កែ"
  },
  {
    type: "video",
    src: "assets/care-short.mp4",
    poster: "assets/video-poster.jpg",
    caption: "វីដេអូខ្លី៖ របៀបសង្កេតសុខភាព និងអាកប្បកិរិយា"
  }
];

const STORAGE_MEDIA_KEY = "dogCareCustomMedia";
const STORAGE_CHECKLIST_KEY = "dogCareChecklist";

const cardsGrid = document.getElementById("cardsGrid");
const searchInput = document.getElementById("searchInput");
const filterBtns = document.querySelectorAll(".filter-btn");
const checklistItems = document.getElementById("checklistItems");
const progressBar = document.getElementById("progressBar");
const progressText = document.getElementById("progressText");
const copyShareBtn = document.getElementById("copyShareBtn");
const copyStatus = document.getElementById("copyStatus");

const mediaForm = document.getElementById("mediaForm");
const mediaTypeInput = document.getElementById("mediaType");
const mediaFileInput = document.getElementById("mediaFile");
const mediaUrlInput = document.getElementById("mediaUrl");
const mediaCaptionInput = document.getElementById("mediaCaption");
const uploadStatus = document.getElementById("uploadStatus");
const exportMediaBtn = document.getElementById("exportMediaBtn");
const clearCustomMediaBtn = document.getElementById("clearCustomMediaBtn");

const mediaGrid = document.getElementById("mediaGrid");
const mediaTabs = document.querySelectorAll(".media-tab");
const lightbox = document.getElementById("lightbox");
const lightboxImg = document.getElementById("lightboxImg");
const lightboxCaption = document.getElementById("lightboxCaption");
const closeLightbox = document.getElementById("closeLightbox");

let activeCategory = "all";
let activeMediaType = "all";
let sessionBlobItems = [];
let customMediaItems = loadCustomMedia();

function escapeHtml(value = "") {
  return String(value)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function isSafeMediaUrl(url = "") {
  const trimmed = url.trim();
  if (!trimmed) return false;
  if (trimmed.startsWith("blob:") || trimmed.startsWith("./") || trimmed.startsWith("assets/")) {
    return true;
  }
  try {
    const parsed = new URL(trimmed, window.location.origin);
    return parsed.protocol === "https:" || parsed.protocol === "http:";
  } catch {
    return false;
  }
}

function loadCustomMedia() {
  try {
    const parsed = JSON.parse(localStorage.getItem(STORAGE_MEDIA_KEY) || "[]");
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function saveCustomMedia(items) {
  localStorage.setItem(STORAGE_MEDIA_KEY, JSON.stringify(items));
}

function getAllMediaItems() {
  return [...baseMediaItems, ...customMediaItems, ...sessionBlobItems];
}

function renderCards() {
  const q = searchInput.value.trim().toLowerCase();
  const filtered = guides.filter((item) => {
    const matchCat = activeCategory === "all" || item.category === activeCategory;
    const matchText =
      item.title.toLowerCase().includes(q) ||
      item.desc.toLowerCase().includes(q) ||
      item.tag.toLowerCase().includes(q);
    return matchCat && matchText;
  });

  cardsGrid.innerHTML = filtered.length
    ? filtered
        .map(
          (item) => `
        <article class="card">
          <span class="tag">${escapeHtml(item.tag)}</span>
          <h3>${escapeHtml(item.title)}</h3>
          <p>${escapeHtml(item.desc)}</p>
        </article>
      `
        )
        .join("")
    : `<p>រកមិនឃើញព័ត៌មានដែលត្រូវគ្នាទេ។</p>`;
}

function renderMedia() {
  if (!mediaGrid) return;
  const list = getAllMediaItems().filter(
    (m) => activeMediaType === "all" || m.type === activeMediaType
  );

  mediaGrid.innerHTML = list.length
    ? list
        .map((item) => {
          const safeSrc = isSafeMediaUrl(item.src) ? escapeHtml(item.src) : "";
          const safeCaption = escapeHtml(item.caption || "");
          const meta = item.repoPath
            ? `<span class="media-meta">Repo: ${escapeHtml(item.repoPath)}</span>`
            : "";

          if (item.type === "video") {
            const posterAttr =
              item.poster && isSafeMediaUrl(item.poster)
                ? `poster="${escapeHtml(item.poster)}"`
                : "";
            return `
              <figure class="media-card">
                <video controls preload="metadata" ${posterAttr}>
                  <source src="${safeSrc}" type="video/mp4" />
                  កម្មវិធីរុករករបស់អ្នកមិនគាំទ្រវីដេអូទេ។
                </video>
                <figcaption>${safeCaption}${meta}</figcaption>
              </figure>
            `;
          }

          return `
            <figure class="media-card">
              <img src="${safeSrc}" alt="${safeCaption}" loading="lazy" class="zoomable-img" />
              <figcaption>${safeCaption}${meta}</figcaption>
            </figure>
          `;
        })
        .join("")
    : `<p>មិនទាន់មានរូបភាព ឬវីដេអូក្នុងប្រភេទនេះទេ។</p>`;

  mediaGrid.querySelectorAll("img").forEach((img) => {
    img.addEventListener("error", () => {
      if (img.dataset.fallbackApplied) return;
      img.dataset.fallbackApplied = "true";
      const notice = document.createElement("div");
      notice.className = "media-placeholder";
      notice.textContent = `មិនទាន់មាន File នៅ path: ${img.getAttribute("src") || "—"}`;
      img.replaceWith(notice);
    });

    img.addEventListener("click", () => {
      lightboxImg.src = img.currentSrc || img.src;
      lightboxImg.alt = img.alt;
      lightboxCaption.textContent = img.alt;
      lightbox.hidden = false;
    });
  });
}

function loadChecklistState() {
  try {
    const parsed = JSON.parse(localStorage.getItem(STORAGE_CHECKLIST_KEY) || "[]");
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function saveChecklistState(state) {
  localStorage.setItem(STORAGE_CHECKLIST_KEY, JSON.stringify(state));
}

function updateProgress() {
  const boxes = [...checklistItems.querySelectorAll("input[type='checkbox']")];
  const checked = boxes.filter((b) => b.checked).length;
  const pct = boxes.length ? Math.round((checked / boxes.length) * 100) : 0;
  progressBar.style.width = `${pct}%`;
  progressText.textContent = `បានបញ្ចប់៖ ${checked} / ${boxes.length} (${pct}%)`;
  saveChecklistState(boxes.map((b) => b.checked));
}

function renderChecklist() {
  const saved = loadChecklistState();
  checklistItems.innerHTML = dailyTasks
    .map(
      (task, idx) => `
    <li>
      <label>
        <input type="checkbox" ${saved[idx] ? "checked" : ""} />
        <span>${escapeHtml(task)}</span>
      </label>
    </li>
  `
    )
    .join("");

  checklistItems
    .querySelectorAll("input[type='checkbox']")
    .forEach((box) => box.addEventListener("change", updateProgress));
  updateProgress();
}

searchInput.addEventListener("input", renderCards);
filterBtns.forEach((btn) => {
  btn.addEventListener("click", () => {
    filterBtns.forEach((b) => b.classList.remove("active"));
    btn.classList.add("active");
    activeCategory = btn.dataset.category;
    renderCards();
  });
});

mediaTabs.forEach((tab) => {
  tab.addEventListener("click", () => {
    mediaTabs.forEach((t) => t.classList.remove("active"));
    tab.classList.add("active");
    activeMediaType = tab.dataset.media;
    renderMedia();
  });
});

mediaFileInput?.addEventListener("change", () => {
  const file = mediaFileInput.files?.[0];
  if (!file) return;
  mediaTypeInput.value = file.type.startsWith("video/") ? "video" : "image";
  if (!mediaCaptionInput.value.trim()) {
    mediaCaptionInput.value = file.name.replace(/\.[^/.]+$/, "");
  }
});

mediaForm?.addEventListener("submit", (e) => {
  e.preventDefault();
  const type = mediaTypeInput.value;
  const caption = mediaCaptionInput.value.trim();
  const file = mediaFileInput.files?.[0];
  const url = mediaUrlInput.value.trim();

  if (!file && !url) {
    uploadStatus.textContent = "សូមជ្រើស File ឬបញ្ចូល Link / Path ជាមុនសិន។";
    return;
  }

  if (file) {
    const blobUrl = URL.createObjectURL(file);
    sessionBlobItems.push({
      type,
      src: blobUrl,
      caption,
      repoPath: `assets/${file.name}`
    });
    uploadStatus.textContent = `បានបង្ហាញ Preview សម្រាប់ "${file.name}" — កុំភ្លេច Upload ទៅ folder assets/ លើ GitHub។`;
  } else {
    if (!isSafeMediaUrl(url)) {
      uploadStatus.textContent = "Link / Path មិនត្រឹមត្រូវ។ សូមប្រើ assets/... ឬ http(s)://។";
      return;
    }
    customMediaItems.push({ type, src: url, caption });
    saveCustomMedia(customMediaItems);
    uploadStatus.textContent = "បានបញ្ចូល Media និងរក្សាទុករួចរាល់!";
  }

  mediaForm.reset();
  renderMedia();
});

exportMediaBtn?.addEventListener("click", async () => {
  const exportData = [
    ...customMediaItems,
    ...sessionBlobItems.map(({ type, repoPath, caption }) => ({
      type,
      src: repoPath,
      caption
    }))
  ];
  const jsonText = JSON.stringify(exportData, null, 2);
  try {
    await navigator.clipboard.writeText(jsonText);
    uploadStatus.textContent = "បានចម្លង JSON សម្រាប់ដាក់ក្នុង GitHub រួចរាល់!";
  } catch {
    uploadStatus.textContent = jsonText;
  }
});

clearCustomMediaBtn?.addEventListener("click", () => {
  sessionBlobItems.forEach((item) => {
    if (item.src.startsWith("blob:")) URL.revokeObjectURL(item.src);
  });
  sessionBlobItems = [];
  customMediaItems = [];
  saveCustomMedia([]);
  renderMedia();
  uploadStatus.textContent = "បានសម្អាត Media ដែលបន្ថែមរួចរាល់។";
});

closeLightbox?.addEventListener("click", () => {
  lightbox.hidden = true;
});
lightbox?.addEventListener("click", (e) => {
  if (e.target === lightbox) lightbox.hidden = true;
});
document.addEventListener("keydown", (e) => {
  if (e.key === "Escape" && !lightbox.hidden) lightbox.hidden = true;
});

copyShareBtn.addEventListener("click", async () => {
  const url = window.location.href;
  const postText =
    `🐕 មគ្គុទ្ទេសក៍របៀបចិញ្ចឹម និងថែទាំសត្វឆ្កែ\n` +
    `• ទឹកស្អាត & របបអាហារត្រឹមត្រូវ\n` +
    `• វ៉ាក់សាំង ការទម្លាក់ព្រូន និងការគ្រប់គ្រងហ្វូង\n` +
    `• ពិនិត្យរបងសុវត្ថិភាពប្រចាំថ្ងៃ\n` +
    `មើលលម្អិតនៅទីនេះ៖ ${url}`;

  try {
    await navigator.clipboard.writeText(postText);
    copyStatus.textContent = "បានចម្លងអត្ថបទសម្រាប់ Post លើ Facebook រួចរាល់!";
  } catch {
    copyStatus.textContent = "មិនអាចចម្លងស្វ័យប្រវត្តិបានទេ — សូមចម្លង Link ដោយផ្ទាល់។";
  }
});

renderCards();
renderMedia();
renderChecklist();
