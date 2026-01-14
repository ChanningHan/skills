# React to Rax 转换规则

## 1. TSX/TS 文件转换

### 1.1 依赖导入转换

#### React → Rax

```typescript
// Before
import React, { useState, useEffect } from 'react';

// After - 确保导入 createElement
import { createElement, useState, useEffect } from 'rax';
```

#### 包替换

参见 [package-mappings.md](./package-mappings.md) 获取完整映射表。

#### 合并同模块导入

合并常规导入和类型导入：

```typescript
// Before
import { Foo } from '@ali/some-pkg';
import type { FooType } from '@ali/some-pkg';

// After
import { Foo } from '@ali/some-pkg-rax';
import type { FooType } from '@ali/some-pkg-rax';
```

### 1.2 样式转换（核心）

#### className → style

```tsx
// Before
<div className={styles.container}>

// After - 必须用 viewport.getResponsiveValueByRpx2px() 包裹
<div style={viewport.getResponsiveValueByRpx2px({ ...styles.container })}>
```

#### viewport 获取方式

根据文件类型和使用场景选择，**优先参考目标仓库已有实现**：

**方式 1: getGlobalViewport（大部分情况）**

```typescript
import { getGlobalViewport } from '@/utils/viewport';

const viewport = getGlobalViewport();
```

**方式 2: useViewport（需要响应式更新的独立模块）**

```typescript
import { useViewport } from '@/hooks/useViewport';

const viewport = useViewport();
```

**判断逻辑：**

1. 先检查目标仓库对应文件是否已有 viewport 获取方式 → 沿用
2. 再检查源文件实现方式作为参考
3. 组件内部使用 → 优先 `getGlobalViewport`
4. 需要响应式更新的独立模块 → 使用 `useViewport`

### 1.3 图片组件转换

```tsx
// Before - VipPicture
import VipPicture from '@ali/v-picture';
<VipPicture source={imgUrl} />

// After - Picture
import Picture from '@ali/rax-picture';
<Picture source={{ uri: imgUrl }} />
```

### 1.4 路径别名转换

将 `@/*` 别名转为相对路径：

```typescript
// Before
import { utils } from '@/utils/helpers';

// After（根据当前文件位置计算）
import { utils } from '../../utils/helpers';
```

使用 `scripts/alias-to-relative.py` 脚本处理，支持：

- import 语句
- require 调用
- 动态 import
- import type 语句

---

## 2. Less 文件迁移

### 2.1 基本原则

- Less 文件**直接复制**到目标仓库，不做内容转换
- Rax 会将 `index.module.less` 的样式转为 JS-style 内联样式对象
- **排除** `*.media.module.less` 文件（大屏适配样式，Rax 不需要）
- **必须删除** Less 文件中的 `@import './index.media.module.less'` 或类似大屏样式引用语句（Rax 不需要大屏适配）

#### 删除 media 样式文件引用

```less
// Before - 源仓库
.container {
  width: 100rpx;
}

// NOTE: 注意确保mediaQuery样式文件的引用保持在文件最末尾
@import './index.media.module.less';

// After - 目标仓库（删除 @import 语句）
.container {
  width: 100rpx;
}
```

### 2.2 不兼容语法检测与修复

以下语法无法转为 JS-style 对象，**必须在迁移时自动修复**：

#### 嵌套语法（必须展开）

**类型 1: 基本嵌套**
```less
// ❌ 不兼容 - 需要展开
.parent {
  .child {
    color: red;
  }
}

// ✅ 修复后 - 扁平结构
.parent .child {
  color: red;
}
```

**类型 2: & 符号嵌套（修饰符）**
```less
// ❌ 不兼容
.button {
  &.primary {
    background: blue;
  }
  &:hover {
    opacity: 0.8;
  }
}

// ✅ 修复后
.button.primary {
  background: blue;
}
.button:hover {
  opacity: 0.8;
}
```

**类型 3: 深层嵌套**
```less
// ❌ 不兼容
.container {
  &.added {
    .leftModule {
      width: 145rpx;
    }
    .rightModule {
      flex: 1;
    }
  }
}

// ✅ 修复后
.container.added {
  /* 修饰符属性 */
}
.container.added .leftModule {
  width: 145rpx;
}
.container.added .rightModule {
  flex: 1;
}
```

**处理流程：**
1. 检测到嵌套语法时，**不要暂停迁移**
2. 自动将嵌套选择器展开为扁平结构
3. 保持原有的样式属性和值不变
4. 记录修复日志供后续查看

#### animation 属性（暂停迁移）

```less
// ❌ 不兼容 - 无法转为 JS-style，需要在源仓库修复
.box {
  animation: fadeIn 0.3s ease;
}
@keyframes fadeIn {
  from { opacity: 0; }
  to { opacity: 1; }
}
```

**处理流程：**
1. **暂停当前文件迁移**
2. 记录问题文件和具体问题
3. 告知用户问题详情
4. 提供 React 项目的修改建议（使用 Rax 动画 API 或内联样式）
5. 等待用户在源仓库修复后，重新获取变更并继续迁移

### 2.3 Less 文件迁移总结

| 语法类型 | 兼容性 | 处理方式 |
|---------|-------|---------|
| 基本选择器 | ✅ 兼容 | 直接复制 |
| 嵌套选择器 | ⚠️ 不兼容 | **自动展开为扁平结构** |
| `&` 修饰符 | ⚠️ 不兼容 | **自动展开为扁平结构** |
| `@import media` | ⚠️ 不需要 | **自动删除引用** |
| animation/keyframes | ❌ 不兼容 | **暂停迁移，提示修复** |

---

## 3. 文件操作类型

### 3.1 新增文件

直接创建，应用上述转换规则。

### 3.2 修改文件

1. 读取目标仓库对应文件
2. 分析源仓库中的变更内容（新增/修改/删除的代码段）
3. 将变更合并到目标文件，同时应用转换规则

### 3.3 删除文件

1. 检查目标文件是否被其他文件引用
2. 如无引用或引用方也在删除列表中 → 直接删除
3. 删除操作记录到迁移报告中

---

## 4. 冲突处理

当无法自动合并时（如同一位置有不同修改）：

1. 暂停迁移
2. 展示冲突详情（源变更 vs 目标现状）
3. 提供处理建议
4. 等待用户决策
