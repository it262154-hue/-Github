// need: 解放に必要な進捗率（2ページ目は1タスク完了＝1%以上）。{title} は目標名に置き換える
const STORY_PAGES = [
  { need:0,   scene:'egg',    text:'荒れた大地に、光る卵がひとつ。\n「{title}」という願いを待っています。' },
  { need:1,   scene:'hatch',  text:'最初の一歩で、殻が割れた。\n小さなドラゴンが目を覚ました。' },
  { need:25,  scene:'sprout', text:'ドラゴンの足あとから芽が出た。\n「{title}」への道に、緑が戻りはじめる。' },
  { need:50,  scene:'fog',    text:'深い霧が行く手を包んだ。\nドラゴンは、あなたを見上げた。',
    choices:{ a:'霧の中を進む', b:'仲間を呼ぶ' } },
  { need:75,  scene:'field',  text:'霧が晴れ、花畑が広がった。',
    after:{ a:'自分の足で進んだ道に、花が続いている。', b:'駆けつけた仲間と、花の道を歩いた。' } },
  { need:100, scene:'ending', text:'大地いっぱいに花が咲き、ドラゴンは空へ。\n「{title}」の絵本が完成した！' }
];
