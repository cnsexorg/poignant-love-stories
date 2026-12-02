# 山有木 · 内容源

唯一内容源。一个故事一个目录：

```text
stories/<door>/<slug>/meta.json
stories/<door>/<slug>/zh.md
stories/<door>/<slug>/en.md
```

- `meta.json`：元数据唯一源。
- `zh.md` / `en.md`：正文唯一源。
- 不生成 `story-bible.jsonl`、`registry.json`、CSV。
- 图片记录在 `images` 仓的 `data/images.jsonl`，故事只引用 `image_ids`。

`meta.json` 的字段定义在 `core/src/schema.ts`，内容仓通过 `@shan-you-mu/core/schema` 校验。

## 当前规模

- 4 门：`love` / `vows` / `parting` / `memory`，每门 60 篇。
- 24 个集合，每个集合 10 篇。
- 240 个故事目录，双语正文；`status: published`。
- 覆盖 7 个文化圈：china、europe、middle-east-persia、south-asia、east-asia、africa、americas。
- 图片记录统一在 `images/data/images.jsonl`，故事只引用 `image_ids`。
