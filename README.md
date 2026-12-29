# English Vocabulary

静态英语词汇练习站。无需登录，界面与释义均为英文。内容主题是 IT 技术经理日常工作，覆盖以下单词：

- denomination
- cardinal
- recruit
- aspire
- ideal
- be on good terms with
- bargain
- bulk
- come upon
- bring about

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

`npm run audio` 会跳过已经生成且非空的 MP3。

## 目录

- `site/`：GitHub Pages 发布的静态文件
- `site/content/`：单词和词汇题
- `site/audio/andrew` 与 `site/audio/emma`：预制音频
- `.github/workflows/pages.yml`：推送到 `main` 后自动部署 GitHub Pages
