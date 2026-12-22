// ホーム画面だけのJS。データはdata.jsの関数経由で触る
(() => {

    // =========================
    // おすすめの夢リスト
    // =========================

    const recommendations = DLData.getRecommendations();

    const list = document.getElementById("recommendList");

    // サンプルデータを画面に表示
    list.innerHTML = recommendations.map(item => `

    <article class="recommend-card">

      <div class="recommend-art" aria-hidden="true">
        ${item.icon}
      </div>

      <div class="recommend-info">

        <strong>
          ${escapeHTML(item.title)}
        </strong>

        <p>
          ${escapeHTML(item.description)} ・ ♡ ${item.count}
        </p>

      </div>

    </article>

  `).join("");

    // =========================
    // 今日の日付
    // =========================

    const now = new Date();

    document.getElementById("todayDate").textContent =

        new Intl.DateTimeFormat("ja-JP", {

            year: "numeric",
            month: "long",
            day: "numeric",
            weekday: "short"

        }).format(now);

    // =========================
    // HTMLエスケープ
    // =========================

    function escapeHTML(value) {

        return String(value).replace(/[&<>"']/g, char => ({

            "&": "&amp;",
            "<": "&lt;",
            ">": "&gt;",
            '"': "&quot;",
            "'": "&#39;"

        }[char]));

    }

})();