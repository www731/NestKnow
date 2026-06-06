# 4DPocket 自托管说明

4DPocket 可以完整运行在你自己的服务器或本地机器上。这份文档主要说明：

- 如何快速启动一个可用实例
- Docker 与数据卷如何配置
- 常用环境变量如何设置
- 遇到问题时如何排查

---

## 快速启动

### 方案一：源码启动

适合本地开发、调试和二次定制。

```bash
uv sync --all-extras
uv run uvicorn fourdpocket.main:app --port 4040
```

前端开发环境：

```bash
cd frontend
pnpm install
pnpm dev
```

默认访问地址：

- 后端：`http://localhost:4040`
- 前端开发服务：`http://localhost:5173`
- Swagger 文档：`http://localhost:4040/docs`

### 方案二：Docker Compose

适合部署。

前置要求：

- Docker 24+
- Docker Compose v2

基础流程：

```bash
cp .env.example .env
docker compose up -d
```

如果你只想先用最小环境，也可以使用仓库中的简化编排文件或只启用 SQLite 方案。

---

## 数据卷说明

`/data` 目录非常重要，通常至少包含以下内容：

- `4dpocket.db`：SQLite 数据库
- `.secret/secret_key`：JWT 密钥文件
- 媒体下载文件
- 上传附件和运行时数据

如果 Docker 部署时没有把 `/data` 挂载到持久化卷，那么容器重启后可能丢失：

- 数据库
- 登录密钥
- 媒体文件
- 部分运行状态

推荐示例：

```yaml
volumes:
  - ./local-data:/data
```

对应环境变量通常为：

```bash
FDP_STORAGE__BASE_PATH=/data
FDP_DATABASE__URL=sqlite:////data/4dpocket.db
```

---

## 备份与恢复

### SQLite

推荐做法是先停止服务，再备份数据目录。

```bash
# 停止服务后备份 data 目录
```

建议至少备份：

- 数据库文件
- `.secret` 目录
- 媒体和附件目录

### PostgreSQL

如果你使用 PostgreSQL，建议通过数据库自身的备份方式完成，例如 `pg_dump`。

---

## 常用环境变量

所有配置都使用 `FDP_` 前缀和双下划线层级命名方式。完整定义以 `src/fourdpocket/config.py` 为准。

### 数据库

| 变量 | 默认值 | 说明 |
|---|---|---|
| `FDP_DATABASE__URL` | `sqlite:///./data/4dpocket.db` | 数据库连接地址 |
| `FDP_DATABASE__ECHO` | `false` | 是否输出 SQL 日志 |

### 认证

| 变量 | 默认值 | 说明 |
|---|---|---|
| `FDP_AUTH__SECRET_KEY` | 自动生成 | JWT 密钥，生产环境建议显式配置 |
| `FDP_AUTH__SECRET_KEY_DIR` | - | 自动生成密钥时的落盘目录 |
| `FDP_AUTH__TOKEN_EXPIRE_MINUTES` | `10080` | JWT 过期时间，单位分钟 |
| `FDP_AUTH__MODE` | `single` | `single` 为单用户模式，`multi` 为多用户模式 |

### 存储

| 变量 | 默认值 | 说明 |
|---|---|---|
| `FDP_STORAGE__BASE_PATH` | `./data` | 存储根目录 |
| `FDP_STORAGE__MAX_ARCHIVE_SIZE_MB` | `50` | 下载媒体包大小限制 |

### 搜索

| 变量 | 默认值 | 说明 |
|---|---|---|
| `FDP_SEARCH__BACKEND` | `sqlite` | 全文搜索后端，可选 `sqlite` 或 `meilisearch` |
| `FDP_SEARCH__MEILI_URL` | `http://localhost:7700` | Meilisearch 地址 |
| `FDP_SEARCH__MEILI_MASTER_KEY` | - | Meilisearch 密钥 |
| `FDP_SEARCH__VECTOR_BACKEND` | `auto` | 向量后端，可选 `auto`、`chroma`、`pgvector` |
| `FDP_SEARCH__CHUNK_SIZE_TOKENS` | `512` | 内容切块大小 |
| `FDP_SEARCH__CHUNK_OVERLAP_TOKENS` | `64` | 切块重叠大小 |
| `FDP_SEARCH__MAX_CHUNKS_PER_ITEM` | `200` | 单条内容最大切块数 |
| `FDP_SEARCH__GRAPH_RANKER_ENABLED` | `true` | 是否启用图谱排序器 |
| `FDP_SEARCH__GRAPH_RANKER_HOP_DECAY` | `0.5` | 图谱邻居衰减系数 |
| `FDP_SEARCH__GRAPH_RANKER_TOP_K` | `50` | 图谱排序返回上限 |

### AI

| 变量 | 默认值 | 说明 |
|---|---|---|
| `FDP_AI__CHAT_PROVIDER` | `ollama` | 聊天模型提供方 |
| `FDP_AI__OLLAMA_URL` | `http://localhost:11434` | Ollama 服务地址 |
| `FDP_AI__OLLAMA_MODEL` | `llama3.2` | Ollama 模型名 |
| `FDP_AI__GROQ_API_KEY` | - | Groq API Key |
| `FDP_AI__NVIDIA_API_KEY` | - | NVIDIA API Key |
| `FDP_AI__CUSTOM_BASE_URL` | - | 自定义兼容接口地址 |
| `FDP_AI__CUSTOM_API_KEY` | - | 自定义接口密钥 |
| `FDP_AI__CUSTOM_MODEL` | - | 自定义模型名称 |
| `FDP_AI__CUSTOM_API_TYPE` | `openai` | 自定义接口类型 |
| `FDP_AI__EMBEDDING_PROVIDER` | `local` | 向量模型提供方 |
| `FDP_AI__EMBEDDING_MODEL` | `all-MiniLM-L6-v2` | 向量模型名称 |
| `FDP_AI__AUTO_TAG` | `true` | 是否自动打标签 |
| `FDP_AI__AUTO_SUMMARIZE` | `true` | 是否自动摘要 |
| `FDP_AI__TAG_CONFIDENCE_THRESHOLD` | `0.7` | 自动标签阈值 |
| `FDP_AI__SYNC_ENRICHMENT` | `false` | 是否同步执行增强流程 |

### 重排器

| 变量 | 默认值 | 说明 |
|---|---|---|
| `FDP_RERANK__ENABLED` | `false` | 是否启用交叉编码重排 |
| `FDP_RERANK__MODEL` | `cross-encoder/ms-marco-MiniLM-L-6-v2` | 重排模型 |
| `FDP_RERANK__CANDIDATE_POOL` | `50` | 重排候选数量 |
| `FDP_RERANK__TOP_K` | `20` | 重排后返回数量 |

### 增强流程

| 变量 | 默认值 | 说明 |
|---|---|---|
| `FDP_ENRICHMENT__EXTRACT_ENTITIES` | `false` | 是否启用实体和关系抽取 |
| `FDP_ENRICHMENT__MAX_ENTITIES_PER_CHUNK` | `20` | 每块最大实体数 |
| `FDP_ENRICHMENT__MAX_RELATIONS_PER_CHUNK` | `15` | 每块最大关系数 |
| `FDP_ENRICHMENT__MAX_ATTEMPTS` | `5` | 单阶段最大重试次数 |
| `FDP_ENRICHMENT__SYNTHESIS_ENABLED` | `true` | 是否启用实体综合 |
| `FDP_ENRICHMENT__SYNTHESIS_MIN_ITEM_COUNT` | `3` | 触发综合所需最小条目数 |
| `FDP_ENRICHMENT__SYNTHESIS_THRESHOLD` | `3` | 再次生成综合的阈值 |
| `FDP_ENRICHMENT__SYNTHESIS_MIN_INTERVAL_HOURS` | `24` | 两次综合间最小间隔 |
| `FDP_ENRICHMENT__SYNTHESIS_MAX_CONTEXT_ITEMS` | `20` | 综合时送入模型的最大证据条目数 |

### 服务

| 变量 | 默认值 | 说明 |
|---|---|---|
| `FDP_SERVER__HOST` | `0.0.0.0` | 监听地址 |
| `FDP_SERVER__PORT` | `4040` | 服务端口 |
| `FDP_SERVER__PUBLIC_URL` | `http://localhost:4040` | 对外公开地址 |
| `FDP_SERVER__CORS_ORIGINS` | `["http://localhost:5173","http://localhost:4040"]` | CORS 白名单 |
| `FDP_SERVER__SECURE_COOKIES` | `false` | HTTPS 环境建议设为 `true` |
| `FDP_SERVER__TRUST_PROXY` | `false` | 位于反向代理后时可设为 `true` |
| `FDP_SERVER__JSON_LOGS` | `false` | 是否输出 JSON 日志 |

### 邮件

| 变量 | 默认值 | 说明 |
|---|---|---|
| `FDP_EMAIL__SMTP_HOST` | - | SMTP 主机 |
| `FDP_EMAIL__SMTP_PORT` | `587` | SMTP 端口 |
| `FDP_EMAIL__SMTP_USER` | - | SMTP 用户名 |
| `FDP_EMAIL__SMTP_PASSWORD` | - | SMTP 密码 |
| `FDP_EMAIL__SMTP_USE_TLS` | `true` | 是否启用 TLS |
| `FDP_EMAIL__FROM_ADDRESS` | - | 发件邮箱 |
| `FDP_EMAIL__FROM_NAME` | `4dpocket` | 发件显示名 |

---

## 部署建议

### 1. 最小可用方案

如果你只是本地或个人使用，建议从下面组合开始：

- SQLite
- `single` 模式
- 本地磁盘 `/data`
- 不接入 Meilisearch / pgvector / ChromaDB

### 2. 多用户方案

如果要多人使用，建议：

- `FDP_AUTH__MODE=multi`
- 使用 PostgreSQL
- 配置反向代理
- 正式启用 HTTPS

### 3. AI 与向量检索方案

如果需要更强搜索能力，可逐步接入：

- Ollama 或云端 AI
- ChromaDB 或 pgvector
- Meilisearch

---

## 常见问题

### 1. 4040 端口被占用

请检查是否已有服务正在运行，或修改 `FDP_SERVER__PORT`。

### 2. 数据库迁移失败

优先执行迁移命令，确认当前数据库版本与代码一致；必要时先备份再重建数据库。

### 3. 向量搜索不可用

请检查：

- SQLite 环境下是否安装了 Chroma 相关依赖
- PostgreSQL 环境下是否启用了 `pgvector`
- `FDP_SEARCH__VECTOR_BACKEND` 是否配置正确

### 4. 条目一直停留在待增强状态

可能原因：

- 后台任务 Worker 未启动
- AI 配置不正确
- 依赖服务未准备完成

如果只需要基本自动标签和摘要，也可以考虑启用同步增强模式。
