---
name: react-to-rax
description: |
  React 到 Rax 代码迁移工具。用于将 React 项目代码迁移到 Rax 框架。
  触发场景：
  (1) 用户请求将 React 代码迁移到 Rax
  (2) 用户需要在两个仓库之间同步代码变更
  (3) 用户提供 git commit id 区间，需要迁移该区间的变更
  (4) 涉及 React → Rax 的任何代码转换任务
  (5) 用户提到"迁移"、"同步代码"、"React to Rax"等关键词
---

# React to Rax 迁移

## 概述

将 React 项目的代码变更同步迁移到 Rax 项目，支持：

- TSX/TS 文件转换（依赖替换、样式转换、组件适配）
- Less 文件迁移（直接复制，检测不兼容语法）
- 路径别名转换（@/* → 相对路径）
- 断点续传和迁移历史记录

## 核心工作流

```
Step 0: 检查迁移状态
  ↓
Step 1: 配置确认
  ↓
Step 2: 获取变更文件
  ↓
Step 3: 分析依赖 & 生成 TODO
  ↓
Step 4: 逐文件迁移
  ↓
Step 5: 验证
  ↓
Step 6: 生成报告
```

### Step 0: 检查迁移状态

检查目标仓库 `.migration/current.json`：

- **存在未完成任务** → 询问是否继续，继续则跳到 Step 4
- **不存在或已完成** → 进入 Step 1

### Step 1: 配置确认

检查目标仓库 `.migration.config.json`：

```json
{
  "sourceRepo": "/path/to/react-project",
  "sourceScope": "src",
  "excludeDirs": ["__tests__", "test"],
  "targetRepo": "/path/to/rax-project"
}
```

- **存在** → 读取并确认，询问是否修改
- **不存在** → 通过对话收集并保存

然后询问本次迁移的 commit 区间（commitStart, commitEnd）。

### Step 2: 获取变更文件

```bash
cd {sourceRepo}
git diff --name-only {commitStart}..{commitEnd} -- {sourceScope}/
```

**过滤规则：**

- 只处理 `sourceScope` 目录
- 排除 `excludeDirs` 中的目录
- 排除 `*.media.module.less`（Rax 不需要大屏适配）
- 排除测试文件

### Step 3: 分析依赖 & 生成 TODO

1. 解析每个文件的 import 语句
2. 构建依赖图，识别被依赖的公共模块
3. 规划迁移顺序：公共组件/工具 → 业务组件 → 页面入口
4. 保存到 `.migration/current.json`

### Step 4: 逐文件迁移

按 TODO 列表顺序处理每个文件：

**TSX/TS 文件：** 参见 [conversion-rules.md](references/conversion-rules.md)

- 依赖导入转换（react → rax，包替换）
- 样式转换（className → style + viewport 包裹）
- 图片组件转换（VipPicture → Picture）
- 路径别名转换（使用 [alias-to-relative.js](scripts/alias-to-relative.js)）

**Less 文件：** 直接复制，检测不兼容语法

每完成一个文件，更新 TODO 状态并保存。

### Step 5: 验证

参见 [validation-rules.md](references/validation-rules.md)

- 验证转换完整性
- 检测遗漏项
- 自动修复可修复问题
- 不可修复问题 → 暂停并告知用户

### Step 6: 生成报告

```markdown
# 迁移报告

## 配置信息
- 源仓库: {sourceRepo}
- 目标仓库: {targetRepo}
- Commit 区间: {commitStart}..{commitEnd}

## 文件统计
- 成功迁移: X
- 需人工处理: Y
- 已跳过: Z

## 详细列表
...
```

归档到 `.migration/history/{日期}_{时间}_{commitEnd前6位}.json`

---

## 迁移状态文件

### .migration.config.json

持久化配置，很少变动：

```typescript
interface MigrationConfig {
  sourceRepo: string;      // 源仓库路径
  sourceScope: string;     // 迁移范围，默认 "src"
  excludeDirs: string[];   // 排除目录
  targetRepo: string;      // 目标仓库路径
}
```

### .migration/current.json

当前进行中的任务，支持断点续传：

```typescript
interface MigrationCurrent {
  config: MigrationConfig;
  task: { commitStart: string; commitEnd: string };
  startTime: string;
  status: 'pending' | 'in_progress' | 'paused' | 'completed';
  todoList: Array<{
    filePath: string;
    type: 'tsx' | 'ts' | 'less' | 'other';
    status: 'pending' | 'in_progress' | 'completed' | 'skipped' | 'failed';
    error?: string;
  }>;
}
```

---

## 参考文档

- [转换规则](references/conversion-rules.md) - TSX/TS/Less 详细转换规则
- [验证规则](references/validation-rules.md) - 迁移后验证检查项
- [包映射表](references/package-mappings.md) - React → Rax 包替换对照表

## 脚本工具

- [alias-to-relative.js](scripts/alias-to-relative.js) - 路径别名转换脚本

---

## Lint 修复

迁移完成后运行：

```bash
cd {targetRepo}
npm run lint:fix
```

无法自动修复的 lint 错误记录到迁移报告。
