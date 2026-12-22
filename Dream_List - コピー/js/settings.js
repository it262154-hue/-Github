// 設定画面だけのJS。データはdata.jsの関数経由で触る
(() => {

    // =========================
    // プロフィールの取得
    // =========================

    const profile = DLData.getProfile() || {

        nickname: "",
        email: ""

    };

    const nickname = document.getElementById("settingNickname");

    const email = document.getElementById("settingEmail");

    // 入力欄に現在の情報を表示
    nickname.value = profile.nickname || "";

    email.value = profile.email || "";

    // プロフィール表示
    renderProfile(profile);

    // =========================
    // プロフィール保存
    // =========================

    document.getElementById("saveProfile").addEventListener("click", () => {

        const name = nickname.value.trim();

        const mail = email.value.trim();

        const message = document.getElementById("saveMessage");

        // ニックネーム確認
        if (!name) {

            message.textContent = "ニックネームを入力してください。";

            message.style.color = "#c34b55";

            return;

        }

        // メールアドレス確認
        if (mail && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(mail)) {

            message.textContent = "メールアドレスの形式を確認してください。";

            message.style.color = "#c34b55";

            return;

        }

        // データ保存
        const updated = DLData.updateProfile({

            nickname: name,
            email: mail

        });

        // プロフィール更新
        renderProfile(updated);

        message.textContent = "プロフィールを保存しました。";

        message.style.color = "#25845e";

        // ヘッダーの名前も更新
        const headerUser = document.querySelector(".header-user");

        if (headerUser) {

            headerUser.textContent = `こんにちは、${name} さん`;

        }

    });

    // =========================
    // ログアウト
    // =========================

    document.getElementById("logoutButton").addEventListener("click", () => {

        if (confirm("ログアウトしますか？")) {

            DLData.logout();

            location.href = "index.html";

        }

    });

    // =========================
    // データ初期化
    // =========================

    document.getElementById("resetButton").addEventListener("click", () => {

        if (confirm(
            "このブラウザに保存されたDream Listのプロフィール・ログイン情報を削除します。この操作は取り消せません。"
        )) {

            DLData.clearAll();

            location.href = "index.html";

        }

    });

    // =========================
    // プロフィール表示関数
    // =========================

    function renderProfile(data) {

        document.getElementById("profileName").textContent =
            data.nickname || "Dreamer";

        document.getElementById("profileEmail").textContent =
            data.email || "メールアドレス未登録";

        document.getElementById("avatarInitial").textContent =
            (data.nickname || "D").charAt(0).toUpperCase();

    }

})();