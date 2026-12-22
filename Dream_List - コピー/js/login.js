// ログインと新規登録の表示を切り替えます。
const authForm = document.querySelector("#auth-form");
const loginTab = document.querySelector("#login-tab");
const signupTab = document.querySelector("#signup-tab");
const nameField = document.querySelector("#name-field");
const title = document.querySelector("#form-title");
const description = document.querySelector("#form-description");
const submitLabel = document.querySelector("#submit-label");
const message = document.querySelector("#form-message");
let signupMode = false;

function setMode(isSignup) {
  signupMode = isSignup;
  loginTab.classList.toggle("active", !isSignup);
  signupTab.classList.toggle("active", isSignup);
  loginTab.setAttribute("aria-selected", String(!isSignup));
  signupTab.setAttribute("aria-selected", String(isSignup));
  nameField.classList.toggle("hidden", !isSignup);
  nameField.querySelector("input").required = isSignup;
  title.textContent = isSignup ? "夢を始めましょう" : "おかえりなさい";
  description.textContent = isSignup ? "アカウントを作って、夢を記録しましょう。" : "ログインして、夢の続きを始めましょう。";
  submitLabel.textContent = isSignup ? "アカウントを作成" : "ログイン";
  authForm.elements.password.autocomplete = isSignup ? "new-password" : "current-password";
  message.textContent = "";
}

loginTab.addEventListener("click", () => setMode(false));
signupTab.addEventListener("click", () => setMode(true));

// このサンプルでは入力したプロフィールを端末のブラウザに保存します。
authForm.addEventListener("submit", (event) => {
  event.preventDefault();
  const formData = new FormData(authForm);
  const profile = {
    name: String(formData.get("username") || "ゆめ"),
    email: String(formData.get("email")),
  };
  localStorage.setItem("dream-list-profile", JSON.stringify(profile));
  message.textContent = signupMode ? "登録しました。ホーム画面へ移動します。" : "ログインしました。ホーム画面へ移動します。";
  window.setTimeout(() => { window.location.href = "home.html"; }, 650);
});
