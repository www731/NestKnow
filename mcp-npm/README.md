# `@onllm-dev/4dpocket-mcp`

这是一个 MCP 客户端启动器，用于把只支持 `stdio` 模式的 MCP 客户端，桥接到远程 4DPocket 实例的 HTTP MCP 服务。

适用场景：

- 客户端本身不直接支持 HTTP MCP
- 你已经有一个启用了 `/mcp` 的 4DPocket 服务
- 你希望通过 PAT 令牌让客户端访问知识库

常见客户端包括：

- Claude Desktop
- Cursor
- Claude Code
- Zed

---

## 使用方式

无需全局安装，可直接通过 `npx` 启动：

```bash
npx @onllm-dev/4dpocket-mcp --url https://your.pocket.tld --token fdp_pat_xxx
```

参数说明：

- `--url`：4DPocket 服务地址
- `--token`：PAT 令牌

---

## 获取 PAT

1. 打开你的 4DPocket 实例
2. 进入 `Settings -> API Tokens & MCP`
3. 点击创建令牌
4. 选择名称和权限范围
5. 复制生成的 `fdp_pat_...` 令牌

注意：

- 令牌通常只显示一次
- 建议按用途拆分多个令牌
- 不建议为普通读取场景开启删除权限

---

## Claude Desktop 配置

在 macOS 或 Windows 的 Claude Desktop 配置文件中加入：

```json
{
  "mcpServers": {
    "4dpocket": {
      "command": "npx",
      "args": [
        "-y",
        "@onllm-dev/4dpocket-mcp",
        "--url",
        "https://your.pocket.tld",
        "--token",
        "fdp_pat_xxx"
      ]
    }
  }
}
```

保存后重启 Claude Desktop。

---

## Cursor 配置

在 `~/.cursor/mcp.json` 中加入：

```json
{
  "mcpServers": {
    "4dpocket": {
      "command": "npx",
      "args": [
        "-y",
        "@onllm-dev/4dpocket-mcp",
        "--url",
        "https://your.pocket.tld",
        "--token",
        "fdp_pat_xxx"
      ]
    }
  }
}
```

---

## Claude Code 配置

如果你的 4DPocket 服务已经直接支持 HTTP MCP，那么可以不使用这个包，直接把 MCP 服务接入客户端：

```bash
claude mcp add --transport http 4dpocket https://your.pocket.tld/mcp --header "Authorization: Bearer fdp_pat_xxx"
```

如果客户端只支持 `stdio`，再使用 `@onllm-dev/4dpocket-mcp` 作为桥接层。

---

## 环境变量方式

除了命令行参数，也可以通过环境变量启动：

```bash
FDP_URL=https://your.pocket.tld FDP_TOKEN=fdp_pat_xxx npx @onllm-dev/4dpocket-mcp
```

---

## 接入后可用的工具

接入成功后，客户端一般可以使用这些 4DPocket MCP 工具：

- `save_knowledge`：保存 URL 或文本内容
- `search_knowledge`：搜索知识库
- `get_knowledge`：读取某条知识详情
- `update_knowledge`：更新标题、内容、标签等
- `refresh_knowledge`：重新抓取或重新增强
- `delete_knowledge`：删除知识条目
- `list_collections`：查看收藏夹
- `add_to_collection`：加入收藏夹
- `get_entity`：获取实体详情
- `get_related_entities`：获取相关实体

具体是否允许执行写入或删除，取决于你的 PAT 权限设置。

---

## 常见问题

### 1. `401 Unauthorized`

通常表示：

- PAT 填错了
- PAT 已被撤销
- PAT 格式不正确

### 2. `/mcp` 返回 `404 Not Found`

通常表示：

- 服务端未启用 MCP
- MCP 地址配置错误
- 当前服务版本不支持该路径

### 3. `ENOTFOUND` 或 `ECONNREFUSED`

通常表示：

- `--url` 不可达
- 域名未解析成功
- 服务未启动
- 防火墙或代理阻断了连接

---

## 许可证

MIT
