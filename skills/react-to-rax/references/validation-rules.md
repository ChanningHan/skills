# 验证规则

迁移完成后需进行验证，确保转换正确。

## 1. TSX/TS 文件验证

### 1.1 React 导入替换

```
✅ 不存在 `from 'react'`
✅ 存在 `from 'rax'`
✅ 代码中包含 `createElement`
```

### 1.2 包依赖替换检查

确认 [package-mappings.md](./package-mappings.md) 中的包已正确替换：

```
✅ 不存在 `@ali/v-viewport`（应为 `@ali/v-viewport-rax`）
✅ 不存在 `@ali/v-picture`（应为 `@ali/v-picture-rax`）
✅ 不存在 `@ali/v-hooks`（应为 `@ali/vip-hooks`）
...
```

### 1.3 Import 一致性

```
✅ 原始 import 内容未丢失（对比源文件）
✅ 类型导入保留完整
```

### 1.4 className 转换完整性

```
✅ 不存在 `className={styles.xxx}` 形式
✅ 所有样式已转为 `style={viewport.getResponsiveValueByRpx2px({...styles.xxx})}`
```

### 1.5 viewport 包裹检查

```
✅ 所有 style 属性值必须使用 viewport.getResponsiveValueByRpx2px() 包裹
✅ viewport 变量已正确获取（getGlobalViewport 或 useViewport）
```

### 1.6 图片组件检查

```
✅ VipPicture 已替换为 Picture
✅ source 属性已转为对象形式 { uri: xxx }
```

---

## 2. Less 文件验证

### 2.1 嵌套语法检测

检测是否存在 Less 嵌套写法：

```less
// 检测模式：选择器块内包含另一个选择器
.parent {
  .child { ... }  // ❌ 不兼容
}
```

**检测方法：** 正则匹配 `\{[^}]*\.[a-zA-Z][\w-]*\s*\{`

### 2.2 animation 检测

检测是否存在 animation 相关属性：

```
❌ animation:
❌ animation-name:
❌ @keyframes
```

**检测方法：** 搜索 `animation` 或 `@keyframes` 关键字

### 2.3 路径一致性

```
✅ 文件已复制到目标仓库对应位置
✅ 目录结构与源仓库保持一致
```

---

## 3. 验证流程

```
对于每个迁移文件:
  1. 根据文件类型选择验证规则
  2. 执行所有适用的检查项
  3. 收集验证结果
  4. 如有失败项:
     - 判断是否可自动修复
     - 可修复 → 执行修复并重新验证
     - 不可修复 → 暂停并告知用户
  5. 所有检查通过 → 标记文件迁移完成
```

---

## 4. 常见问题修复

### 4.1 遗漏 createElement

```typescript
// 检测：有 JSX 但没有 createElement 导入
// 修复：添加 createElement 到 rax 导入
import { createElement, useState } from 'rax';
```

### 4.2 样式未包裹 viewport

```tsx
// 检测：style={...styles.xxx} 或 style={styles.xxx}
// 修复：添加 viewport 包裹
style={viewport.getResponsiveValueByRpx2px({ ...styles.xxx })}
```

### 4.3 图片 source 格式错误

```tsx
// 检测：Picture 组件的 source 不是对象
// 修复：转为对象形式
source={{ uri: imgUrl }}
```
