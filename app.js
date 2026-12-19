const state = {
  slideIdx: 0,
  slideTimer: null,
  blogFilter: "All",
  search: "",
  posts: { news: [], blog: [] }
};

const slidesData = [
  {
    badge: "Flagship Grant • PI",
    title: "AIQ-Shield (€123,373 — TU RISE)",
    desc: "Quantum-Proofing AI: A Zero-Trust Approach combining post-quantum cryptography and formal assurance.",
    logo: "assets/img/logos/aiq_shield.jpg",
    logoAlt: "AIQ-Shield logo"
  },
  {
    badge: "National Infrastructure",
    title: "IrelandQCI (€10M)",
    desc: "Building a Quantum Communication Infrastructure for Ireland under Digital Europe & Irish Government.",
    logo: "assets/img/logos/irelandQCI.png",
    logoAlt: "IrelandQCI logo"
  },
  {
    badge: "Patent Filing • 2026",
    title: "UK Patent Application GB2613872.7 — PairLock",
    desc: "Quantum-verified, tamper-evident ML-KEM key exchange embedding CHSH nonlocality verification.",
    logo: "assets/img/logos/pairlock.png",
    logoAlt: "PairLock logo"
  },
  {
    badge: "Horizon Europe",
    title: "QUESTING (€4.5M) & Q-FENCE (€7.5M)",
    desc: "Quantum network debugging, supervision, and quantum-resistant digital infrastructure.",
    logo: "assets/img/logos/qfence.png",
    logoAlt: "Q-FENCE logo"
  }
];

function initSlideshow() {
  const track = document.getElementById("slidesTrack");
  const dots = document.getElementById("slideDots");
  if (!track || !dots) return;

  track.innerHTML = slidesData.map((s, i) => `
    <article class="slide ${i === 0 ? "active" : ""}">
      <div>
        <div class="slide-badge">${s.badge}</div>
        <h3>${s.title}</h3>
        <p>${s.desc}</p>
        ${s.logo ? `
          <div class="slide-logos">
            <img src="${s.logo}" alt="${s.logoAlt}" class="slide-logo" loading="lazy" />
          </div>
        ` : ""}
      </div>
      <div class="section-sub">Slide ${i + 1} of ${slidesData.length}</div>
    </article>
  `).join("");

  dots.innerHTML = slidesData.map((_, i) => `
    <button class="dot ${i === 0 ? "active" : ""}" aria-label="Go to slide ${i + 1}" onclick="goSlide(${i})"></button>
  `).join("");

  restartSlideTimer();
}

function goSlide(idx) {
  state.slideIdx = (idx + slidesData.length) % slidesData.length;
  document.querySelectorAll(".slide").forEach((el, i) => el.classList.toggle("active", i === state.slideIdx));
  document.querySelectorAll(".dot").forEach((el, i) => el.classList.toggle("active", i === state.slideIdx));
  restartSlideTimer();
}

function restartSlideTimer() {
  clearInterval(state.slideTimer);
  state.slideTimer = setInterval(() => goSlide(state.slideIdx + 1), 5500);
}

function initDropdowns() {
  document.querySelectorAll("[data-dropdown]").forEach(drop => {
    const btn = drop.querySelector(".drop-btn");
    btn?.addEventListener("click", (e) => {
      e.stopPropagation();
      const wasOpen = drop.classList.contains("open");
      closeAllDropdowns();
      if (!wasOpen) drop.classList.add("open");
    });
  });
  document.addEventListener("click", closeAllDropdowns);
}

function closeAllDropdowns() {
  document.querySelectorAll("[data-dropdown]").forEach(d => d.classList.remove("open"));
}

function initMobileMenu() {
  const toggle = document.getElementById("menuToggle");
  const nav = document.getElementById("navLinks");
  toggle?.addEventListener("click", () => nav?.classList.toggle("open"));
  nav?.querySelectorAll("a").forEach(a => a.addEventListener("click", () => nav.classList.remove("open")));
}

function initScrollEffects() {
  const bar = document.getElementById("scrollProgress");
  window.addEventListener("scroll", () => {
    const max = document.documentElement.scrollHeight - window.innerHeight;
    if (bar && max > 0) bar.style.width = `${(window.scrollY / max) * 100}%`;
  }, { passive: true });

  const io = new IntersectionObserver((entries) => {
    entries.forEach(e => { if (e.isIntersecting) e.target.classList.add("visible"); });
  }, { threshold: 0.12 });
  document.querySelectorAll(".reveal").forEach(el => io.observe(el));
}

async function loadPosts() {
  try {
    const res = await fetch("content/posts.json", { cache: "no-store" });
    if (!res.ok) throw new Error("Fetch failed");
    state.posts = await res.json();
  } catch {
    state.posts = {
      news: [{ date: "2026-12", tag: "Notice", title: "Run via local server or GitHub Pages", summary: "Edit content/posts.json to publish news and blog entries.", link: "#contact" }],
      blog: [{ slug: "local-preview", date: "2026-12-19", category: "Guide", readTime: "1 min", title: "Starter Blog Entry", summary: "", excerpt: "Add entries to content/posts.json.", body: ["This fallback renders if opened via file://."] }]
    };
  }
  renderNews();
  renderBlogFilters();
  renderBlog();
}

function renderNews() {
  const el = document.getElementById("newsList");
  if (!el) return;
  el.innerHTML = state.posts.news.map(item => `
    <article class="card">
      <div class="meta">${item.date} • ${item.tag}</div>
      <h3>${item.title}</h3>
      <p>${item.summary}</p>
    </article>
  `).join("");
}

function renderBlogFilters() {
  const wrap = document.getElementById("blogFilters");
  if (!wrap) return;
  const cats = ["All", ...new Set(state.posts.blog.map(p => p.category))];
  wrap.innerHTML = cats.map(c => `
    <button class="chip ${state.blogFilter === c ? "active" : ""}" onclick="setBlogFilter('${c.replace(/'/g, "\\'")}')">${c}</button>
  `).join("");
}

function setBlogFilter(cat) {
  state.blogFilter = cat;
  renderBlogFilters();
  renderBlog();
}

function renderBlog() {
  const el = document.getElementById("blogList");
  if (!el) return;
  const q = state.search.trim().toLowerCase();
  const filtered = state.posts.blog.filter(p => {
    const matchesCat = state.blogFilter === "All" || p.category === state.blogFilter;
    const hay = `${p.title} ${p.excerpt} ${p.category} ${(p.body || []).join(" ")}`.toLowerCase();
    return matchesCat && (!q || hay.includes(q));
  });

  el.innerHTML = filtered.length ? filtered.map(p => `
    <article class="card">
      <div class="meta">${p.date} • ${p.category} • ${p.readTime || "Draft"}</div>
      <h3>${p.title}</h3>
      <p>${p.excerpt}</p>
      <details style="margin-top:0.75rem;">
        <summary style="cursor:pointer;color:var(--accent);font-size:0.88rem;">Read entry</summary>
        <div style="margin-top:0.55rem;color:var(--muted);font-size:0.92rem;">
          ${(p.body || []).map(para => `<p style="margin-bottom:0.55rem;">${para}</p>`).join("")}
        </div>
      </details>
    </article>
  `).join("") : `<div class="card"><p>No matching posts yet.</p></div>`;
}

function initComposer() {
  const openBtn = document.getElementById("openComposerBtn");
  const panel = document.getElementById("editorPanel");
  const form = document.getElementById("composerForm");
  const exportBtn = document.getElementById("exportJsonBtn");

  openBtn?.addEventListener("click", () => {
    closeAllDropdowns();
    panel?.classList.toggle("open");
  });

  form?.addEventListener("submit", (e) => {
    e.preventDefault();
    const type = document.getElementById("postType").value;
    const title = document.getElementById("postTitle").value.trim();
    const category = document.getElementById("postCategory").value.trim() || "Update";
    const date = document.getElementById("postDate").value || "2026-12-19";
    const bodyText = document.getElementById("postBody").value.trim();
    if (!title) return;

    if (type === "news") {
      state.posts.news.unshift({ date, tag: category, title, summary: bodyText, link: "#news" });
      renderNews();
    } else {
      state.posts.blog.unshift({
        slug: title.toLowerCase().replace(/[^a-z0-9]+/g, "-"),
        date, category, readTime: "Local Draft",
        title, excerpt: bodyText.slice(0, 140), body: [bodyText]
      });
      renderBlogFilters();
      renderBlog();
    }
    form.reset();
    alert("Added to live preview! Click 'Download posts.json' to save permanently into content/posts.json.");
  });

  exportBtn?.addEventListener("click", () => {
    const blob = new Blob([JSON.stringify(state.posts, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url; a.download = "posts.json"; a.click();
    URL.revokeObjectURL(url);
  });
}

document.addEventListener("DOMContentLoaded", () => {
  initSlideshow();
  initDropdowns();
  initMobileMenu();
  initScrollEffects();
  initComposer();
  loadPosts();

  document.getElementById("prevSlide")?.addEventListener("click", () => goSlide(state.slideIdx - 1));
  document.getElementById("nextSlide")?.addEventListener("click", () => goSlide(state.slideIdx + 1));
  document.getElementById("blogSearch")?.addEventListener("input", (e) => {
    state.search = e.target.value;
    renderBlog();
  });
});
