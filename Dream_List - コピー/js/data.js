// データの読み書きは全部ここ経由。各画面はlocalStorageを直接触らない。
// async/awaitで書いておくと、後からFirebaseに変えても各画面のコードはそのまま使える。
const KEY = "dream-list-data";
function load() { try { return JSON.parse(localStorage.getItem(KEY)) || { goals: [], posts: [] } } catch { return { goals: [], posts: [] } } }
function save(d) { localStorage.setItem(KEY, JSON.stringify(d)) }
async function getGoals() { return load().goals }
async function saveGoal(goal) {
  const d = load(); const i = d.goals.findIndex(g => g.id === goal.id);
  if (i >= 0) d.goals[i] = goal; else d.goals.push(goal); save(d); return goal
}
async function getPosts() { return load().posts }
async function savePost(post) { const d = load(); d.posts.push(post); save(d); return post }
// 目標の形（案）: {id,title,category,deadline,priority,status,visibility,tasks:[{id,title,done}]}
// Dream Listのデータ保存窓口
// 画面側からlocalStorageを直接操作しないでください。

window.DLData = (() => {

  // 保存に使用するキー
  const USER_KEY = "dreamList.user";
  const SESSION_KEY = "dreamList.session";

  // データの読み込み
  const read = (key, fallback = null) => {

    try {

      const value = localStorage.getItem(key);

      return value === null
        ? fallback
        : JSON.parse(value);

    } catch (error) {

      console.error("データ読み込みエラー:", error);

      return fallback;

    }

  };

  // データの保存
  const write = (key, value) => {

    try {

      localStorage.setItem(key, JSON.stringify(value));

      return true;

    } catch (error) {

      console.error("データ保存エラー:", error);

      return false;

    }

  };

  return {

    // ログイン中のユーザー情報を取得
    getCurrentUser() {

      return read(SESSION_KEY);

    },

    // プロフィール情報を取得
    getProfile() {

      return read(USER_KEY);

    },

    // ログイン
    login(profile) {

      const user = {

        nickname: profile.nickname,
        email: profile.email || "",
        updatedAt: new Date().toISOString()

      };

      write(USER_KEY, user);

      write(SESSION_KEY, {

        nickname: user.nickname,
        loginAt: new Date().toISOString()

      });

      return user;

    },

    // プロフィール変更
    updateProfile(profile) {

      const current = this.getProfile() || {};

      const user = {

        ...current,
        ...profile,
        updatedAt: new Date().toISOString()

      };

      write(USER_KEY, user);

      const session = this.getCurrentUser();

      if (session) {

        write(SESSION_KEY, {

          ...session,
          nickname: user.nickname

        });

      }

      return user;

    },

    // ログアウト
    logout() {

      localStorage.removeItem(SESSION_KEY);

    },

    // おすすめデータ取得
    getRecommendations() {

      return window.DLSampleData.recommendations;

    },

    // 保存データの初期化
    clearAll() {

      localStorage.removeItem(USER_KEY);
      localStorage.removeItem(SESSION_KEY);

    }

  };

})();