---
name: proposal-reviewer
description: 指导 AI Agent 从多个专业角色视角（技术专家、产品经理、交互设计师、资深编辑、资深运营等等）评审方案文档，并生成综合评审报告。适用于技术方案、产品方案、设计方案、文章等各领域文档的评审。
---

# 方案评审

从多个专业角色视角评审方案文档，生成结构化评审报告。

## 前置依赖

**⚠️ 重要：本 Skill 的报告生成脚本依赖 `handlebars` 包，必须在执行评审流程前完成依赖检查。**

### 步骤 0：检查并安装依赖（必需）

在开始评审流程之前，**必须**执行以下步骤：

**1. 检查依赖是否存在**：

```bash
node -e "require('handlebars')" 2>/dev/null && echo "✓ handlebars 已安装" || echo "✗ handlebars 未安装"
```

**2. 如果依赖未安装**：

优先尝试全局安装（可在任何项目中使用）：

```bash
npm install -g handlebars
```

如果全局安装失败，尝试安装到当前项目：

```bash
npm install handlebars --save-dev
```

**3. 如果安装失败**（网络权限受限或其他原因）：

**必须立即停止评审流程**，向用户返回以下信息并结束对话：

```
⚠️ 依赖缺失：无法自动安装 handlebars 包

请手动执行以下步骤后重新发起评审：

1. 全局安装（推荐，可在任何项目中使用）：
   npm install -g handlebars

2. 或在项目中安装：
   npm install handlebars --save-dev

3. 安装完成后，重新发起方案评审请求

原因：报告生成脚本需要 handlebars 模板引擎来渲染 Markdown 和 HTML 报告。
```

**只有依赖检查通过后，才能继续执行后续的评审流程。**

---

## 评审流程

1. **理解方案文档**：理解方案文档的整体结构和关键章节
2. **分析方案结构**：提取核心要素（比如对于技术方案：背景、目标、架构、方案选型、实施计划、风险评估等；对于文章：提取主题、结构、内容要点、目标受众等。应该根据方案的类型，提取相应的核心要素）
3. **角色评审**：根据方案类型选择合适的评审角色，从各角色的专业视角独立评审
4. **汇总评审意见**：整理各角色意见，识别共性问题和分歧点，提取关键优势和担忧
5. **生成评审报告**：**必须严格按照以下步骤执行，禁止跳过任何步骤**：
   - **步骤 5.0：确定报告目录位置**：报告目录必须与被评审文档**同级**，目录命名格式：`{方案名称}-review-{时间戳}/`（见"报告生成"章节的详细说明）
   - **步骤 5.1：生成 JSON 数据**：将评审结果按照标准 JSON 格式输出并保存到报告目录中的 `data.json` 文件（必须符合 `references/json-schema.md` 中定义的结构）
   - **步骤 5.2：使用脚本生成 Markdown 报告**：执行 `node scripts/generate-markdown.js <input-json> <output-md>` 生成 Markdown 报告
   - **步骤 5.3：使用脚本生成 HTML 报告**：执行 `node scripts/generate-html.js <input-json> <output-html>` 生成 HTML 报告
   - **⚠️ 重要**：
     - 禁止直接生成 Markdown 或 HTML 报告，必须先生成 JSON，然后通过脚本转换
     - 报告目录必须与被评审文档同级，确保输出位置可预测

## 角色选择

根据方案类型和评审目标选择合适的评审角色：

- **分析方案内容**：识别方案涉及的技术领域（前端/后端/全栈）、业务领域、用户体验等
- **匹配角色**：根据方案类型从可用角色中选择（见[角色定义指南](./references/roles-guide.md)）
- **生成新角色**：如果现有角色无法满足需求，可以根据方案特点生成定制化角色（参考现有角色结构，定义角色定位、关注领域、评审维度）

角色定义见：[角色定义指南](./references/roles-guide.md)

## 评审输出格式

每个角色的评审意见包含：

- **评审维度评价**：按各维度评分（1-5分）并给出具体评价、优势、问题、建议
- **整体评价**：总结优势、担忧、建议，给出综合评分

评分标准见：[评分标准指南](./references/scoring-guide.md)

## 模板匹配与使用

### 模板匹配

根据输入方案匹配评审模板：

1. **分析方案内容**：识别方案的核心主题和关注点（技术实现、业务价值、架构设计、性能优化等）
2. **匹配模板类型**：
   - 主要涉及前端技术、UI/UX → `proposal-templates/frontend-proposal-template.md`
   - 主要涉及后端架构、接口设计 → `proposal-templates/backend-proposal-template.md`
   - 主要涉及系统架构设计 → `proposal-templates/architecture-proposal-template.md`
   - 主要涉及产品功能、业务价值 → `proposal-templates/product-proposal-template.md`
   - 系统重构和升级 → `proposal-templates/refactoring-proposal-template.md`
   - 性能优化和调优 → `proposal-templates/performance-optimization-template.md`
   - 主要涉及文章内容、编辑、写作 → `proposal-templates/article-review-template.md`
3. **选择模板**：选择最符合方案类型的模板

所有可用模板见：[模板汇总](./references/proposal-templates-guide.md)

### 多模板组合

对于复杂方案，可以组合使用多个模板：

1. **主模板**：选择最符合方案类型的模板作为主模板
2. **补充模板**：参考其他模板的评审要点，补充评审维度
3. **合并评审**：将多个模板的评审维度合并到最终评审报告中

**示例**：前端重构方案可以组合使用重构方案模板（主）+ 前端方案模板（补充）+ 性能优化模板（补充）

### 生成自定义模板

如果现有模板无法满足评审需求，可以根据方案特点生成定制化模板：

1. **分析方案特点**：识别方案的特殊评审需求和关注点
2. **定义评审维度**：根据方案特点定义评审维度
3. **生成模板内容**：生成符合需求的模板内容（可选：参考现有模板结构）

生成模板时应保持：
- 标准评审报告结构（概述、角色评审、汇总、行动项、结论）
- 统一的评分体系（1-5分制）
- 清晰的评审维度定义

## 报告生成

**⚠️ 重要：报告生成是评审流程的必需步骤，必须严格按照以下流程执行，禁止跳过任何步骤或直接生成报告文件。**

评审完成后，**必须**按以下步骤生成可视化报告：

### 步骤 1：生成 JSON 数据（必需）

**⚠️ 这是报告生成的第一步，必须首先完成。禁止跳过此步骤直接生成 Markdown 或 HTML 报告。**

将评审结果按照标准 JSON 格式输出并保存为文件。JSON 数据结构必须符合 `references/json-schema.md` 中定义的结构，包含：
- `metadata`：方案基本信息和评审人员信息
- `reviews`：各角色的评审意见（维度评价和整体评价）
- `summary`：评审汇总（整体评分、关键优势、主要担忧、改进建议）
- `actionItems`：行动项列表（可选）
- `conclusion`：结论和后续建议（可选）

### 步骤 2：使用脚本生成报告（必需）

**⚠️ 必须使用脚本将 JSON 数据转换为报告，禁止手动编写 Markdown 或 HTML 报告。**

使用脚本将 JSON 数据转换为可视化报告：

**生成 Markdown 报告**：
```bash
# 脚本路径相对于 skill 目录：skills/proposal-reviewer/scripts/generate-markdown.js
node scripts/generate-markdown.js <input-json> <output-md>
```

**生成 HTML 报告**：
```bash
# 脚本路径相对于 skill 目录：skills/proposal-reviewer/scripts/generate-html.js
node scripts/generate-html.js <input-json> <output-html>
```

**执行示例**：

假设被评审文档路径为：`/path/to/project/docs/api-design-proposal.md`

```bash
# 1. 确定报告目录路径（与被评审文档同级）
# 报告目录：/path/to/project/docs/api-design-proposal-review-20250127-143022/

# 2. 先生成 JSON 数据文件（步骤 1）
# 保存为：/path/to/project/docs/api-design-proposal-review-20250127-143022/data.json

# 3. 使用脚本生成 Markdown 报告（步骤 2.1）
node scripts/generate-markdown.js \
  /path/to/project/docs/api-design-proposal-review-20250127-143022/data.json \
  /path/to/project/docs/api-design-proposal-review-20250127-143022/report.md

# 4. 使用脚本生成 HTML 报告（步骤 2.2）
node scripts/generate-html.js \
  /path/to/project/docs/api-design-proposal-review-20250127-143022/data.json \
  /path/to/project/docs/api-design-proposal-review-20250127-143022/report.html
```

**输出目录位置和文件命名**：

**⚠️ 重要：报告目录位置规则**

1. **目录位置**：报告目录必须与被评审文档**同级**（在同一目录层级）
2. **目录命名格式**：`{方案名称}-review-{时间戳}/`
   - `{方案名称}`：从被评审文档的文件名或内容中提取（去除扩展名，使用 kebab-case）
   - `{时间戳}`：格式为 `YYYYMMDD-HHMMSS`（24小时制）
   - **命名优势**：使用方案名称作为前缀，在文件列表按名称排序时，报告目录会紧挨着被评审文档，便于查找和关联
3. **目录结构**：所有评审输出文件保存在该目录中

**示例场景**：

假设被评审文档路径为：`/path/to/project/docs/api-design-proposal.md`

则报告目录应为：`/path/to/project/docs/api-design-proposal-review-20250127-143022/`

目录结构示例（按名称排序时，报告目录紧挨着被评审文档）：
```
/path/to/project/docs/
├── api-design-proposal.md                         # 被评审文档
├── api-design-proposal-review-20250127-143022/    # 报告目录（与被评审文档同级，排序时相邻）
│   ├── data.json              # 结构化评审数据（JSON 格式）
│   ├── report.md              # Markdown 格式报告
│   └── report.html            # HTML 格式报告（可视化）
└── other-document.md                              # 其他文档
```

**确定报告目录路径的方法**：
1. 获取被评审文档的绝对路径
2. 提取文档所在目录路径
3. 提取文档文件名（不含扩展名）作为方案名称
4. 生成时间戳（格式：`YYYYMMDD-HHMMSS`）
5. 组合生成报告目录路径：`{文档所在目录}/{方案名称}-review-{时间戳}/`

参数说明：
- `input-json`：步骤 1 生成的 JSON 文件路径（对应目录中的 `data.json`）
- `output-md`：输出的 Markdown 报告路径（对应目录中的 `report.md`）
- `output-html`：输出的 HTML 报告路径（对应目录中的 `report.html`）

### 参考资料

- [JSON 数据结构定义](./references/json-schema.md) - 完整的 JSON Schema 和数据示例
- [Markdown 模板](./assets/report-templates/markdown-template.md) - Markdown 报告模板
- [HTML 模板](./assets/report-templates/html-template.html) - HTML 报告模板

## 注意事项

1. **角色独立性**：每个角色独立评审，从该角色的专业视角出发
2. **评审深度**：评审应具体、详细，避免泛泛而谈
3. **建设性意见**：不仅要指出问题，还要提供改进建议
4. **客观公正**：基于事实和专业知识评审，避免主观臆断
5. **结构化输出**：严格按照定义的格式输出评审意见
6. **⚠️ 报告生成流程**：**必须严格按照"报告生成"章节定义的流程执行**：
   - **报告目录位置**：报告目录必须与被评审文档**同级**（在同一目录层级），确保输出位置可预测
   - **目录命名**：使用格式 `{方案名称}-review-{时间戳}/`，其中方案名称从被评审文档文件名提取（去除扩展名，kebab-case），时间戳格式为 `YYYYMMDD-HHMMSS`
   - **生成顺序**：禁止直接生成 Markdown 或 HTML 报告文件，必须先生成 JSON 数据文件（`data.json`），然后使用脚本转换
   - **脚本使用**：必须使用 `scripts/generate-markdown.js` 脚本生成 Markdown 报告，必须使用 `scripts/generate-html.js` 脚本生成 HTML 报告
   - **文件保存**：所有输出文件（`data.json`、`report.md`、`report.html`）必须保存在报告目录中

## 参考资料

- [角色定义汇总](./references/roles/index.md) - 所有可用角色的汇总表格和选择指南
- [评分标准指南](./references/scoring-guide.md) - 评分等级和权重定义
- [模板汇总](./references/proposal-templates-guide.md) - 所有可用模板的汇总表格
