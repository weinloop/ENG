# English Vocabulary

静态英语词汇练习站。无需登录，界面与释义均为英文。当前只保留 B2 级别，题目来自提供的词表，共 589 项。复习页按学习日期安排当天新词、昨天、3 天前、7 天前、14 天前和一组更早的词。之后每天的 10 个新词可以在复习页加入，并保存在当前浏览器。站内另有看单词选释义、看英文释义回忆单词、短语专项，以及读故事时标记生词。选错的释义会进入复习列表。每个单词都配有代码生成的简易示意图。Speak 加粗单词弹窗从上到下依次显示简图、30 词以内的牛津风格英文详解、同义词、反义词（没有合适反义词时显示 none）、例句和发音。释义题旁边也会显示对应的图。Speak 页默认收起日历，点击日期后再弹出选择。没有口语内容的日期会置灰且不能选。每天提供一篇不超过 60 词的背诵短文，主题是 IT 技术经理的日常工作。短文里的学习单词会加粗，点击后打开同一个单词弹窗。短文可以播放一次，也可以打开循环图标一直播放。单词列表可以播放发音。学完当天内容后可以标记为已学，日历上该日期会显示底色。以后新加的当天词组如果还没有写好的口语稿，会先用这些词的例句生成。站内另有每日双人对话听写：按句播放、检查、跳过，并显示英文释义。听写记录只保存在当前浏览器。站内另有三篇使用这些词汇的英文短篇阅读页，以及一篇北港长篇阅读。长篇按正式阅读页排版，学习词加粗，点击后弹出简图、详细英文释义、同义词、反义词、例句和发音。长篇本身暂不生成整篇语音。

词汇发音使用预制神经网络音频：

- `en-US-AndrewNeural`（男声）
- `en-US-EmmaNeural`（女声）

仓库：[https://github.com/weinloop/ENG](https://github.com/weinloop/ENG)

线上页面：[https://weinloop.github.io/ENG/](https://weinloop.github.io/ENG/)

## 本地启动

```bash
npm test
npm run serve
```

浏览器打开 [http://127.0.0.1:4173](http://127.0.0.1:4173)。

## 重新生成内容

```bash
npm run content
python3 -m venv .venv
.venv/bin/pip install edge-tts==7.4.3
npm run audio
```

`npm run audio` 会跳过已经生成且非空的 MP3，并同时生成每日口语例句、短文音频和听写对话音频。

## 目录

- `site/`：GitHub Pages 发布的静态文件
- `site/content/`：B2 单词、词汇题、每日口语稿、听写对话和短篇阅读页
- `site/audio/andrew` 与 `site/audio/emma`：预制音频
- `site/audio/dictation`：每日双人对话听写音频
- `.github/workflows/pages.yml`：推送到 `main` 后自动部署 GitHub Pages
