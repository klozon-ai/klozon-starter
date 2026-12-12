# Klozon default Astro template

官方默认 Astro 服务端渲染模板。页面、品牌与导航由 Klozon 内容协议驱动，不包含具体演示站点的业务文案或媒体。

```bash
KLOZON_SITE=default pnpm dev
```

支持以下环境变量：

- `KLOZON_BASE_URL`：查询服务地址，默认 `http://127.0.0.1:8080`。
- `KLOZON_SITE`：站点键，默认 `default`。
- `KLOZON_MEDIA_BASE_URL`：相对媒体 Key 的可选 CDN 前缀。
- `PUBLIC_SITE_URL`：canonical、JSON-LD 与 Sitemap 使用的公开站点地址。

首页读取 `page/home` 的 `sections`；支持 `hero`、`capabilities` 与 `story` 三类区块。`page.template` 为 `contact` 时展示询盘表单，`legal` 与其他模板使用通用正文布局。

`site_config.capabilities` 控制账户、购物车与询盘入口。询盘通过同源 `POST /api/inquiry` 转发至 Klozon `intake:lead`，支持无 JavaScript 提交及蜜罐字段。

模板字段依赖以 `template.manifest.json` 为准；本地类型由 `klz schema export --ts` 生成，不要手工修改 `src/klozon-types.ts`。
