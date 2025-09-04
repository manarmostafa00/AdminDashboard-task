    (function () {
      function getLocalState() {
        return {
          localPosts: JSON.parse(localStorage.getItem('localPosts') || '[]'),
          postEdits: JSON.parse(localStorage.getItem('postEdits') || '{}'),
          deletedPostIds: JSON.parse(localStorage.getItem('deletedPostIds') || '[]')
        };
      }

      async function loadCounts() {
        try {
          const [users, remotePosts, allComments] = await Promise.all([
            fetchJson('https://jsonplaceholder.typicode.com/users'),
            fetchJson('https://jsonplaceholder.typicode.com/posts'),
            fetchJson('https://jsonplaceholder.typicode.com/comments')
          ]);

          const { localPosts, postEdits, deletedPostIds } = getLocalState();
          let base = remotePosts.filter(p => !deletedPostIds.includes(p.id));
          base = base.map(p => (postEdits[p.id] ? { ...p, ...postEdits[p.id] } : p));
          const currentPosts = base.concat(localPosts || []);
          const currentPostIds = currentPosts.map(p => p.id);
          document.getElementById('usersCount').textContent = users.length;
          document.getElementById('postsCount').textContent = currentPosts.length;
          const commentsCount = allComments.filter(c => currentPostIds.includes(c.postId)).length;
          document.getElementById('commentsCount').textContent = commentsCount;

        } catch (err) {
          console.error(err);
        }
      }
      window.updateDashboardCounts = loadCounts;

      document.addEventListener('DOMContentLoaded', () => {
        loadCounts();
      });
    })();
(function () {
  toastr.options = {
    positionClass: 'toast-bottom-right',
    progressBar: true,
    timeOut: 2200
  };
  document.addEventListener('DOMContentLoaded', () => {
    applyTheme(getTheme());
    document.querySelectorAll('.themeToggleBtn').forEach(btn => {
      btn.addEventListener('click', () => window.toggleTheme());
    });
  });

  window.showLoader = function () {
    const el = document.getElementById('loaderOverlay');
    if (el) el.style.display = 'flex';
  };
  window.hideLoader = function () {
    const el = document.getElementById('loaderOverlay');
    if (el) el.style.display = 'none';
  };
    window.fetchJson = async function (url, opts) {
    try {
      showLoader();
      const res = await fetch(url, opts);
      if (!res.ok) throw new Error('Network response was not ok');
      return await res.json();
    } catch (err) {
      console.error(err);
      toastr.error('Network error');
      throw err;
    } finally {
      hideLoader();
    }
  };
})();
const body = document.body;
  const themeBtn = document.getElementById("theme-toggle");
  function applyTheme(theme) {
    body.setAttribute("data-theme", theme);
    localStorage.setItem("theme", theme);
    themeBtn.textContent = theme === "dark" ? "☀ Light Mode" : "🌙 Dark Mode";
  }
  const savedTheme = localStorage.getItem("theme") || "light";
  applyTheme(savedTheme);
  themeBtn.addEventListener("click", () => {
    const current = body.getAttribute("data-theme");
    const nextTheme = current === "light" ? "dark" : "light";
    applyTheme(nextTheme);
  });
