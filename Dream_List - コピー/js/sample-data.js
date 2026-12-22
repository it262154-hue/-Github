// 開発・デモ用ダミーデータ。初回だけlocalStorageに入れる
if (!localStorage.getItem("dream-list-data")) {
  localStorage.setItem("dream-list-data", JSON.stringify({
    goals: [{
      id: "g1", title: "毎日30分勉強する", category: "勉強", deadline: "", priority: "中", status: "挑戦中", visibility: "公開",
      tasks: [{ id: "t1", title: "今日の分をやる", done: false }]
    }],
    posts: [{ id: "p1", goalId: "g1", text: "1日目できた", supportType: "応援", visibility: "公開" }]
  }));
}
// 開発用サンプルデータ
// 実際のユーザーデータとは分けて管理します。

window.DLSampleData = {

  recommendations: [

    {
      title: "旅行に行く",
      category: "旅行",
      count: 432,
      icon: "✈️",
      description: "行きたい場所を見つけよう"
    },

    {
      title: "プログラミングをマスターする",
      category: "勉強",
      count: 210,
      icon: "💻",
      description: "毎日の学習を積み重ねよう"
    },

    {
      title: "健康な体をつくる",
      category: "健康",
      count: 178,
      icon: "🏃",
      description: "小さな習慣から始めよう"
    }

  ]

};