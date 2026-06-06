# MCP 服务说明

4DPocket 内置了一个 MCP 服务，支持让 Claude Desktop、Cursor、Continue、Claude Code 等兼容 MCP 的客户端直接访问你的知识库内容。

通过 MCP，客户端可以在你授权的范围内读取、搜索、写入、更新和管理知识条目。

---

## 服务地址

默认挂载路径如下：

```text
http://your-server:4040/mcp/
```

说明：

- 服务挂载在 `/mcp`
- `/mcp` 与 `/mcp/` 都可以访问
- 生产环境建议正确设置 `FDP_SERVER__PUBLIC_URL`
- 对外提供服务时建议启用 HTTPS

---

## 创建 PAT 令牌

MCP 客户端通过个人访问令牌（PAT）进行认证。

创建 PAT 前，需要先通过 Web 界面登录，获得有效的 JWT 会话，然后调用接口创建令牌。

```http
POST /api/v1/auth/tokens
Content-Type: application/json
Authorization: Bearer <your-jwt>

{
  "name": "Claude Desktop",
  "role": "editor",
  "all_collections": true,
  "include_uncollected": true,
  "allow_deletion": false,
  "admin_scope": false,
  "expires_at": null
}
```

接口返回结果中会包含一次性明文 `token`，格式类似：

```text
fdp_pat_xxxxxx_yyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyy
```

注意：

- 明文令牌只会显示一次
- 系统不会保存明文，只保存哈希值
- 请在生成后立即复制并妥善保管

---

## PAT 权限字段说明

这些字段控制 MCP 客户端可以访问哪些数据、可以执行哪些操作。

| 字段 | 类型 | 默认值 | 说明 |
|---|---|---|---|
| `role` | `viewer` / `editor` | `viewer` | `viewer` 只能读，`editor` 可以执行写入和更新操作 |
| `all_collections` | `bool` | `true` | 是否可访问当前用户的全部收藏夹 |
| `collection_ids` | `UUID[]` | - | 当 `all_collections=false` 时，仅允许访问指定收藏夹 |
| `include_uncollected` | `bool` | `true` | 是否允许访问未归类到收藏夹中的内容 |
| `allow_deletion` | `bool` | `false` | 是否允许执行删除操作 |
| `admin_scope` | `bool` | `false` | 是否允许调用管理员接口，仅管理员可创建 |
| `expires_at` | `datetime \| null` | `null` | 过期时间，`null` 表示不过期 |

建议：

- 普通客户端优先使用 `viewer`
- 只有确实需要写入时再使用 `editor`
- `allow_deletion` 默认保持关闭更安全

---

## 配置 Claude Desktop

把以下配置加入 `claude_desktop_config.json`：

```json
{
  "mcpServers": {
    "4dpocket": {
      "type": "http",
      "url": "http://your-server:4040/mcp/",
      "headers": {
        "Authorization": "Bearer fdp_pat_xxxxxx_yyyyyyy..."
      }
    }
  }
}
```

保存后重启 Claude Desktop，即可自动识别 MCP 工具。

---

## 配置 Continue

在 `.continue/config.json` 中加入：

```json
{
  "experimental": {
    "modelContextProtocolServers": [
      {
        "transport": {
          "type": "http",
          "url": "http://your-server:4040/mcp/"
        },
        "requestOptions": {
          "headers": {
            "Authorization": "Bearer fdp_pat_xxxxxx_yyyyyyy..."
          }
        }
      }
    ]
  }
}
```

---

## 可用工具

以下是项目中注册的核心 MCP 工具。具体参数以 `src/fourdpocket/mcp/server.py` 中的实现为准。

| 工具名 | 所需权限 | 说明 |
|---|---|---|
| `search_knowledge` | `viewer` | 在知识库中执行混合搜索，支持关键词、向量和图谱相关能力 |
| `search_in_collection` | `viewer` | 在指定收藏夹中搜索内容 |
| `get_knowledge` | `viewer` | 按 `knowledge_id` 获取单条知识详情 |
| `list_collections` | `viewer` | 列出当前令牌可访问的收藏夹 |
| `get_entity` | `viewer` | 获取实体详情，包括别名和综合描述 |
| `get_related_entities` | `viewer` | 获取与指定实体相关的其它实体 |
| `save_knowledge` | `editor` | 保存新知识，可提交 URL 或纯文本内容 |
| `update_knowledge` | `editor` | 更新已有知识的标题、内容、标签等字段 |
| `refresh_knowledge` | `editor` | 重新执行增强流程，可选重新抓取源内容 |
| `delete_knowledge` | `editor` + `allow_deletion` | 删除知识条目及其关联数据 |
| `add_to_collection` | `editor` | 将指定知识加入收藏夹 |

---

## 使用建议

### 读写权限分离

建议给不同客户端分配不同令牌：

- 阅读型客户端：使用 `viewer`
- 可写型客户端：使用 `editor`
- 管理用途客户端：仅在必要时启用 `admin_scope`

### 收藏夹范围控制

如果希望某个 MCP 客户端只能访问部分内容，建议：

- 将 `all_collections` 设为 `false`
- 仅授予 `collection_ids` 中列出的收藏夹
- 视情况关闭 `include_uncollected`

### 删除能力控制

`delete_knowledge` 需要：

- `role=editor`
- `allow_deletion=true`

如果只是做搜索、读取、总结、整理，建议不要开启删除权限。

---

## 安全说明

- 令牌格式为 `fdp_pat_<前缀>_<随机串>`
- 系统仅存储令牌哈希值，不保存明文
- 建议生产环境始终使用 HTTPS
- 建议按用途拆分多个令牌，避免一个令牌权限过大
- 令牌可通过接口或管理界面撤销
- 每次 MCP 调用都会记录审计事件，便于回溯

---

## 常见问题

### 1. 返回 `401 Unauthorized`

通常表示：

- PAT 错误
- PAT 已失效或被撤销
- 请求头未正确带上 `Authorization: Bearer ...`

### 2. 访问 `/mcp` 返回 404

通常表示：

- 服务未正确启动
- 当前实例版本不包含 MCP 服务
- 反向代理未转发 `/mcp`

### 3. 客户端连接不上

请依次检查：

- 服务地址是否正确
- 本机或服务器防火墙是否放通端口
- 反向代理是否正确转发
- `FDP_SERVER__PUBLIC_URL` 是否配置正确

---

## 相关文件

- MCP 服务实现：`src/fourdpocket/mcp/server.py`
- MCP 工具实现：`src/fourdpocket/mcp/tools.py`
- PAT 接口：`src/fourdpocket/api/api_tokens.py`
- PAT 数据模型：`src/fourdpocket/models/api_token.py`
