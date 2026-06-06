#  API 概览

所有接口统一以 `/api/v1` 为前缀。

- Swagger 文档：`/docs`
- OpenAPI JSON：`/openapi.json`

这份文档用于快速了解接口分组和主要用途。更完整的请求参数、返回结构和示例，请直接查看运行中的 Swagger 文档。

认证方式：

- JWT Bearer Token：来自 `POST /api/v1/auth/login`
- PAT Bearer Token：来自 `POST /api/v1/auth/tokens`

---

## Auth

文件：`src/fourdpocket/api/auth.py`

负责注册、登录、个人资料与密码管理。

| 方法 | 路径 | 说明 |
|---|---|---|
| POST | `/auth/register` | 注册新用户，多用户模式下首个注册用户自动成为管理员 |
| POST | `/auth/login` | 使用用户名或邮箱登录并返回 JWT |
| GET | `/auth/me` | 获取当前登录用户资料 |
| POST | `/auth/logout` | 注销当前会话 |
| PATCH | `/auth/me` | 更新当前用户资料 |
| DELETE | `/auth/me` | 删除当前用户账号 |
| PATCH | `/auth/password` | 修改当前用户密码 |

---

## API Tokens / PAT

文件：`src/fourdpocket/api/api_tokens.py`

用于创建和管理个人访问令牌，主要服务于 MCP 客户端和程序化调用。

| 方法 | 路径 | 说明 |
|---|---|---|
| POST | `/auth/tokens` | 创建新的 PAT，明文令牌仅返回一次 |
| GET | `/auth/tokens` | 获取当前用户的全部 PAT |
| DELETE | `/auth/tokens/{token_id}` | 撤销指定 PAT |
| GET | `/auth/tokens/{token_id}/events` | 查看指定 PAT 的审计事件 |
| POST | `/auth/tokens/revoke-all` | 撤销当前用户的全部 PAT |

---

## Items

文件：`src/fourdpocket/api/items.py`

知识条目的核心接口，包含创建、查询、更新、删除，以及增强、媒体和批量操作。

| 方法 | 路径 | 说明 |
|---|---|---|
| POST | `/items` | 创建知识条目，可提交 URL 或笔记内容 |
| GET | `/items` | 列表查询，支持分页、排序和过滤 |
| GET | `/items/timeline` | 按时间线返回条目 |
| GET | `/items/reading-queue` | 获取待读内容 |
| GET | `/items/reading-list` | 获取阅读列表 |
| GET | `/items/read` | 获取已读内容 |
| GET | `/items/check-url` | 检查某个 URL 是否已保存 |
| GET | `/items/queue-stats` | 获取待读、收藏、归档等统计信息 |
| GET | `/items/{item_id}` | 获取单条知识详情 |
| GET | `/items/{item_id}/tags` | 获取知识条目标签 |
| PATCH | `/items/{item_id}` | 更新知识条目字段 |
| DELETE | `/items/{item_id}` | 删除知识条目及关联数据 |
| POST | `/items/{item_id}/tags` | 给条目添加标签 |
| DELETE | `/items/{item_id}/tags/{tag_id}` | 从条目移除标签 |
| POST | `/items/{item_id}/archive` | 归档条目 |
| POST | `/items/{item_id}/reprocess` | 重新进入增强流程 |
| GET | `/items/{item_id}/related` | 获取相关条目 |
| GET | `/items/{item_id}/enrichment` | 查看增强流程状态 |
| PATCH | `/items/{item_id}/reading-progress` | 更新阅读进度 |
| POST | `/items/bulk` | 批量创建、更新或删除 |
| POST | `/items/{item_id}/download-video` | 对视频类条目发起下载任务 |
| GET | `/items/{item_id}/media-proxy` | 代理源站媒体内容 |
| GET | `/items/{item_id}/media/{path}` | 返回本地已下载媒体文件 |

---

## Collections

文件：`src/fourdpocket/api/collections.py`

用于管理收藏夹及其条目、笔记和 RSS 输出。

| 方法 | 路径 | 说明 |
|---|---|---|
| POST | `/collections` | 创建收藏夹 |
| GET | `/collections` | 获取当前用户全部收藏夹 |
| GET | `/collections/{collection_id}` | 获取单个收藏夹详情 |
| PATCH | `/collections/{collection_id}` | 更新收藏夹信息 |
| DELETE | `/collections/{collection_id}` | 删除收藏夹 |
| POST | `/collections/{collection_id}/items` | 向收藏夹添加条目 |
| DELETE | `/collections/{collection_id}/items/{item_id}` | 从收藏夹移除条目 |
| PUT | `/collections/{collection_id}/items/reorder` | 调整收藏夹内条目顺序 |
| GET | `/collections/{collection_id}/smart-items` | 获取 AI 推荐的候选条目 |
| GET | `/collections/{collection_id}/items` | 获取收藏夹内条目列表 |
| GET | `/collections/{collection_id}/rss` | 输出收藏夹 RSS |
| POST | `/collections/{collection_id}/notes` | 向收藏夹添加笔记 |
| DELETE | `/collections/{collection_id}/notes/{note_id}` | 从收藏夹移除笔记 |
| GET | `/collections/{collection_id}/notes` | 获取收藏夹下的笔记列表 |

---

## Tags

文件：`src/fourdpocket/api/tags.py`

标签的创建、管理、合并和查询。

| 方法 | 路径 | 说明 |
|---|---|---|
| POST | `/tags` | 创建标签 |
| GET | `/tags` | 获取标签列表 |
| GET | `/tags/{tag_id}` | 获取标签详情 |
| PATCH | `/tags/{tag_id}` | 更新标签 |
| DELETE | `/tags/{tag_id}` | 删除标签 |
| GET | `/tags/suggestions/merge` | 获取 AI 标签合并建议 |
| POST | `/tags/merge` | 合并多个标签 |
| GET | `/tags/{tag_id}/items` | 获取某标签下的条目 |

---

## Search

文件：`src/fourdpocket/api/search.py`

统一搜索接口，支持关键词搜索、语义搜索、混合搜索和过滤搜索。

| 方法 | 路径 | 说明 |
|---|---|---|
| GET | `/search` | 关键词搜索 |
| GET | `/search/unified` | 条目和笔记统一搜索 |
| GET | `/search/hybrid` | 混合搜索 |
| GET | `/search/semantic` | 纯语义搜索 |
| GET | `/search/filters` | 获取可用过滤条件 |

---

## Notes

文件：`src/fourdpocket/api/notes.py`

独立笔记接口，支持标签、摘要与 AI 标题生成。

| 方法 | 路径 | 说明 |
|---|---|---|
| POST | `/notes` | 创建笔记 |
| GET | `/notes` | 获取笔记列表 |
| GET | `/notes/search` | 在笔记中搜索 |
| GET | `/notes/{note_id}` | 获取单篇笔记 |
| PATCH | `/notes/{note_id}` | 更新笔记 |
| DELETE | `/notes/{note_id}` | 删除笔记 |
| POST | `/notes/{note_id}/tags` | 给笔记添加标签 |
| DELETE | `/notes/{note_id}/tags/{tag_id}` | 从笔记移除标签 |
| GET | `/notes/{note_id}/tags` | 获取笔记标签 |
| POST | `/notes/{note_id}/summarize` | 生成笔记摘要 |
| POST | `/notes/{note_id}/generate-title` | 生成笔记标题 |

---

## Highlights

文件：`src/fourdpocket/api/highlights.py`

管理条目和笔记中的高亮内容与批注。

| 方法 | 路径 | 说明 |
|---|---|---|
| GET | `/highlights` | 获取高亮列表 |
| POST | `/highlights` | 创建高亮 |
| PATCH | `/highlights/{highlight_id}` | 更新高亮颜色或批注 |
| DELETE | `/highlights/{highlight_id}` | 删除高亮 |
| GET | `/highlights/search` | 搜索高亮文本 |

---

## Comments

文件：`src/fourdpocket/api/comments.py`

为知识条目提供评论能力。

| 方法 | 路径 | 说明 |
|---|---|---|
| POST | `/items/{item_id}/comments` | 新增评论 |
| GET | `/items/{item_id}/comments` | 获取评论列表 |
| DELETE | `/items/{item_id}/comments/{comment_id}` | 删除评论 |

---

## Entities

文件：`src/fourdpocket/api/entities.py`

实体图谱相关接口，用于查看知识中的实体、关系和综合结果。

| 方法 | 路径 | 说明 |
|---|---|---|
| GET | `/entities/graph` | 获取完整实体图谱 |
| GET | `/entities` | 获取实体列表 |
| GET | `/entities/{entity_id}` | 获取单个实体详情 |
| POST | `/entities/{entity_id}/synthesize` | 触发实体综合内容重建 |
| GET | `/entities/{entity_id}/items` | 获取提到该实体的条目 |
| GET | `/entities/{entity_id}/related` | 获取相关实体 |

---

## Sharing

文件：`src/fourdpocket/api/sharing.py`

负责私有分享、公开分享和分享历史。

| 方法 | 路径 | 说明 |
|---|---|---|
| POST | `/shares` | 创建分享 |
| GET | `/shares` | 获取当前用户创建的分享 |
| DELETE | `/shares/{share_id}` | 删除或撤销分享 |
| POST | `/shares/{share_id}/recipients` | 添加分享对象 |
| DELETE | `/shares/{share_id}/recipients/{user_id}` | 移除分享对象 |
| GET | `/shares/shared-with-me` | 查看他人分享给我的内容 |
| POST | `/shares/{share_id}/accept` | 接受分享邀请 |
| GET | `/shares/history` | 查看分享历史 |
| GET | `/public/{token}` | 通过公开 token 访问分享内容 |

---

## Feeds 与 RSS

### Knowledge Feed

文件：`src/fourdpocket/api/feeds.py`

用于订阅其他用户公开共享的知识流。

| 方法 | 路径 | 说明 |
|---|---|---|
| POST | `/feeds/subscribe/{user_id}` | 订阅某用户的公开知识流 |
| DELETE | `/feeds/unsubscribe/{user_id}` | 取消订阅 |
| GET | `/feeds` | 获取已订阅知识流内容 |

### RSS

文件：`src/fourdpocket/api/rss.py`

订阅外部 RSS / Atom 内容，并将新内容纳入知识库。

| 方法 | 路径 | 说明 |
|---|---|---|
| GET | `/rss` | 获取 RSS 订阅列表 |
| POST | `/rss` | 创建 RSS 订阅 |
| PATCH | `/rss/{feed_id}` | 更新订阅配置 |
| DELETE | `/rss/{feed_id}` | 删除订阅 |
| POST | `/rss/{feed_id}/fetch` | 手动拉取一次 |
| GET | `/rss/{feed_id}/entries` | 获取订阅条目列表 |
| POST | `/rss/{feed_id}/entries/{entry_id}/approve` | 审批待入库条目 |
| PATCH | `/rss/{feed_id}/entries/{entry_id}` | 更新订阅条目元信息 |

---

## AI

文件：`src/fourdpocket/api/ai.py`

用于执行即时 AI 操作并检查 AI 服务状态。

| 方法 | 路径 | 说明 |
|---|---|---|
| GET | `/ai/status` | 检查 AI 服务状态 |
| POST | `/ai/items/{item_id}/enrich` | 手动触发 AI 增强 |
| GET | `/ai/suggest-collection` | 获取收藏夹归属建议 |
| GET | `/ai/knowledge-gaps` | 获取知识缺口分析 |
| GET | `/ai/stale-items` | 检测可能过时的内容 |
| GET | `/ai/cross-platform` | 分析跨平台重复或关联内容 |
| POST | `/ai/transcribe` | 转写上传的音频或视频文件 |

---

## Import / Export

文件：`src/fourdpocket/api/import_export.py`

用于导入外部数据和导出知识库。

| 方法 | 路径 | 说明 |
|---|---|---|
| POST | `/import/{source}` | 从外部来源导入数据 |
| GET | `/export/{format}` | 以指定格式导出全部数据 |

---

## Settings

文件：`src/fourdpocket/api/settings.py`

用于管理当前用户的个性化设置。

| 方法 | 路径 | 说明 |
|---|---|---|
| GET | `/settings` | 获取设置 |
| PATCH | `/settings` | 更新设置 |

---

## Stats

文件：`src/fourdpocket/api/stats.py`

用于返回首页统计和部分公开统计信息。

| 方法 | 路径 | 说明 |
|---|---|---|
| GET | `/stats` | 获取当前用户统计信息 |
| GET | `/users/{user_id}/public` | 获取某用户的公开统计数据 |

---

## Item Links

文件：`src/fourdpocket/api/item_links.py`

用于给一个主题条目绑定多个链接。

| 方法 | 路径 | 说明 |
|---|---|---|
| GET | `/items/{item_id}/links` | 获取条目的全部链接 |
| POST | `/items/{item_id}/links` | 添加链接 |
| DELETE | `/items/{item_id}/links/{link_id}` | 删除链接 |
| PUT | `/items/{item_id}/links/reorder` | 调整链接顺序 |

---

## Rules

文件：`src/fourdpocket/api/rules.py`

自动化规则接口，可根据 URL、平台、标题、内容等条件自动打标签或加入收藏夹。

| 方法 | 路径 | 说明 |
|---|---|---|
| GET | `/rules` | 获取规则列表 |
| POST | `/rules` | 创建规则 |
| PATCH | `/rules/{rule_id}` | 更新规则 |
| DELETE | `/rules/{rule_id}` | 删除规则 |

---

## Saved Filters

文件：`src/fourdpocket/api/saved_filters.py`

用于保存和执行“命名过滤器”或“保存的搜索条件”。

| 方法 | 路径 | 说明 |
|---|---|---|
| GET | `/filters` | 获取保存的过滤器 |
| POST | `/filters` | 创建过滤器 |
| DELETE | `/filters/{filter_id}` | 删除过滤器 |
| PATCH | `/filters/{filter_id}` | 更新过滤器 |
| GET | `/filters/{filter_id}/execute` | 执行过滤器 |

---

## Admin

文件：`src/fourdpocket/api/admin.py`

管理员接口，用于实例级配置、用户管理和全局统计。

| 方法 | 路径 | 说明 |
|---|---|---|
| GET | `/admin/stats` | 获取实例级统计数据 |
| GET | `/admin/users` | 获取全部用户 |
| GET | `/admin/users/{user_id}` | 获取某个用户详情 |
| PATCH | `/admin/users/{user_id}` | 更新用户状态、角色或配额 |
| DELETE | `/admin/users/{user_id}` | 删除用户及其全部数据 |
| GET | `/admin/ai-settings` | 获取 AI 配置 |
| PATCH | `/admin/ai-settings` | 更新 AI 配置 |
| GET | `/admin/search-settings` | 获取搜索配置 |
| PATCH | `/admin/search-settings` | 更新搜索配置 |
| GET | `/admin/settings` | 获取实例设置 |
| PATCH | `/admin/settings` | 更新实例设置 |

---

## Health

文件：`src/fourdpocket/api/health.py`

健康检查接口，无需认证。

| 方法 | 路径 | 说明 |
|---|---|---|
| GET | `/health/detailed` | 检查数据库、搜索后端与后台任务状态 |
