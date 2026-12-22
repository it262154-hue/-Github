// 共通JS: ヘッダーと下部タブを全画面に自動生成する。担当者だけが触る
// 全画面共通のヘッダー・下部ナビゲーションと画面遷移を管理します。

(() => {

  // 現在のページを取得
  const page = location.pathname.split("/").pop() || "index.html";

  const isLogin = page === "index.html";

  // ログイン情報を取得
  const user = window.DLData?.getCurrentUser();

  // 未ログインならログイン画面へ移動
  if (!isLogin && !user) {

    location.replace("index.html");
    return;

  }

  // ログイン画面では共通部分を生成しない
  if (isLogin) return;

  // =========================
  // 共通ヘッダー
  // =========================

  const header = document.getElementById("appHeader");

  if (header) {

    header.innerHTML = `
      <header class="site-header">

        <a class="header-brand" href="home.html">
          <span>★</span>
          Dream List
        </a>

        <div class="header-user">
          こんにちは、${escapeHTML(user.nickname)} さん
        </div>

      </header>
    `;

  }

  // =========================
  // 下部タブ
  // =========================

  const nav = document.getElementById("bottomNav");

  if (nav) {

    const items = [

      {
        label: "ホーム",
        icon: "⌂",
        href: "home.html",
        active: page === "home.html"
      },

      {
        label: "探す",
        icon: "⌕",
        href: "#",
        soon: true
      },

      {
        label: "追加",
        icon: "＋",
        href: "#",
        soon: true
      },

      {
        label: "マイページ",
        icon: "♙",
        href: "#",
        soon: true
      },

      {
        label: "その他",
        icon: "•••",
        href: "settings.html",
        active: page === "settings.html"
      }

    ];

    nav.innerHTML = `
      <nav class="bottom-nav">

        <div class="bottom-nav-inner">

          ${items.map(item => `

            <a
              class="nav-item ${item.active ? "active" : ""}"
              href="${item.href}"
              ${item.soon ? 'data-coming-soon' : ""}
            >

              <span class="nav-icon">
                ${item.icon}
              </span>

              <span>
                ${item.label}
              </span>

            </a>

          `).join("")}

        </div>

      </nav>
    `;

  }

  // =========================
  // 未実装機能の案内
  // =========================

  document.addEventListener("click", event => {

    const link = event.target.closest("[data-coming-soon]");

    if (link) {

      event.preventDefault();

      alert("この機能は今後実装する予定です。");

    }

  });

  // =========================
  // HTMLエスケープ
  // =========================

  function escapeHTML(value) {

    return String(value ?? "").replace(/[&<>"']/g, char => ({

      "&": "&amp;",
      "<": "&lt;",
      ">": "&gt;",
      '"': "&quot;",
      "'": "&#39;"

    }[char]));

  }

})();