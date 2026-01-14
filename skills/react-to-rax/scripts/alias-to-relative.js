#!/usr/bin/env node

/**
 * 将路径别名（如 @/*）转换为相对路径
 * 
 * 用法：
 * node alias-to-relative.js --file <file_path> --src-dir <src_directory>
 * node alias-to-relative.js --dir <directory> --src-dir <src_directory>
 * 
 * 参数：
 * --file: 要处理的单个文件路径
 * --dir: 要批量处理的目录路径
 * --src-dir: 源代码根目录（必需）
 * --alias: 路径别名，默认为 @
 * --dry-run: 仅输出变更，不实际修改文件
 */

const fs = require('fs');
const path = require('path');

// 解析命令行参数
function parseArgs() {
  const args = process.argv.slice(2);
  const options = {
    file: null,
    dir: null,
    srcDir: null,
    alias: '@',
    dryRun: false,
  };

  for (let i = 0; i < args.length; i++) {
    const arg = args[i];
    if (arg === '--file' && i + 1 < args.length) {
      options.file = args[++i];
    } else if (arg === '--dir' && i + 1 < args.length) {
      options.dir = args[++i];
    } else if (arg === '--src-dir' && i + 1 < args.length) {
      options.srcDir = args[++i];
    } else if (arg === '--alias' && i + 1 < args.length) {
      options.alias = args[++i];
    } else if (arg === '--dry-run') {
      options.dryRun = true;
    }
  }

  return options;
}

// 计算相对路径
function getRelativePath(fromFile, toPath, srcDir, alias) {
  // 移除别名前缀
  const aliasPrefix = alias + '/';
  if (!toPath.startsWith(aliasPrefix)) {
    return toPath; // 不是别名路径，直接返回
  }

  // 获取别名后的路径
  const targetPath = toPath.substring(aliasPrefix.length);
  
  // 构建完整的目标路径
  const fullTargetPath = path.join(srcDir, targetPath);
  
  // 获取当前文件所在目录
  const fromDir = path.dirname(fromFile);
  
  // 计算相对路径
  let relativePath = path.relative(fromDir, fullTargetPath);
  
  // 规范化路径分隔符为 /
  relativePath = relativePath.split(path.sep).join('/');
  
  // 如果不是以 . 或 .. 开头，添加 ./
  if (!relativePath.startsWith('.')) {
    relativePath = './' + relativePath;
  }
  
  return relativePath;
}

// 处理文件内容
function processFileContent(filePath, srcDir, alias, dryRun) {
  const content = fs.readFileSync(filePath, 'utf8');
  const lines = content.split('\n');
  let modified = false;
  let changes = 0;

  const newLines = lines.map(line => {
    // 匹配 import 或 require 语句中的路径
    const importRegex = new RegExp(`(from\\s+['"])${alias}/([^'"]+)(['"])`, 'g');
    const requireRegex = new RegExp(`(require\\s*\\(['"])${alias}/([^'"]+)(['"]\\))`, 'g');
    
    let newLine = line;
    
    // 处理 import 语句
    newLine = newLine.replace(importRegex, (match, prefix, importPath, suffix) => {
      const aliasPath = alias + '/' + importPath;
      const relativePath = getRelativePath(filePath, aliasPath, srcDir, alias);
      if (relativePath !== aliasPath) {
        modified = true;
        changes++;
        return prefix + relativePath + suffix;
      }
      return match;
    });
    
    // 处理 require 语句
    newLine = newLine.replace(requireRegex, (match, prefix, importPath, suffix) => {
      const aliasPath = alias + '/' + importPath;
      const relativePath = getRelativePath(filePath, aliasPath, srcDir, alias);
      if (relativePath !== aliasPath) {
        modified = true;
        changes++;
        return prefix + relativePath + suffix;
      }
      return match;
    });
    
    return newLine;
  });

  if (modified) {
    const newContent = newLines.join('\n');
    
    if (dryRun) {
      console.log(`[DRY RUN] ${filePath}: ${changes} 处替换`);
    } else {
      fs.writeFileSync(filePath, newContent, 'utf8');
      console.log(`✓ ${filePath}: ${changes} 处替换`);
    }
    
    return changes;
  }
  
  return 0;
}

// 递归处理目录
function processDirectory(dirPath, srcDir, alias, dryRun) {
  const entries = fs.readdirSync(dirPath, { withFileTypes: true });
  let totalChanges = 0;
  let filesProcessed = 0;

  for (const entry of entries) {
    const fullPath = path.join(dirPath, entry.name);
    
    if (entry.isDirectory()) {
      // 跳过 node_modules 和隐藏目录
      if (entry.name === 'node_modules' || entry.name.startsWith('.')) {
        continue;
      }
      const result = processDirectory(fullPath, srcDir, alias, dryRun);
      totalChanges += result.changes;
      filesProcessed += result.files;
    } else if (entry.isFile()) {
      // 只处理 .ts, .tsx, .js, .jsx 文件
      const ext = path.extname(entry.name);
      if (['.ts', '.tsx', '.js', '.jsx'].includes(ext)) {
        const changes = processFileContent(fullPath, srcDir, alias, dryRun);
        totalChanges += changes;
        filesProcessed++;
      }
    }
  }

  return { changes: totalChanges, files: filesProcessed };
}

// 主函数
function main() {
  const options = parseArgs();

  // 验证参数
  if (!options.srcDir) {
    console.error('错误: 必须指定 --src-dir 参数');
    process.exit(1);
  }

  if (!options.file && !options.dir) {
    console.error('错误: 必须指定 --file 或 --dir 参数');
    process.exit(1);
  }

  // 解析绝对路径
  const srcDir = path.resolve(options.srcDir);
  
  if (!fs.existsSync(srcDir)) {
    console.error(`错误: 源目录不存在: ${srcDir}`);
    process.exit(1);
  }

  if (options.dryRun) {
    console.log('=== DRY RUN 模式 ===\n');
  }

  if (options.file) {
    // 处理单个文件
    const filePath = path.resolve(options.file);
    
    if (!fs.existsSync(filePath)) {
      console.error(`错误: 文件不存在: ${filePath}`);
      process.exit(1);
    }
    
    const changes = processFileContent(filePath, srcDir, options.alias, options.dryRun);
    
    if (changes === 0) {
      console.log(`✓ ${filePath}: 无需修改`);
    }
  } else if (options.dir) {
    // 处理目录
    const dirPath = path.resolve(options.dir);
    
    if (!fs.existsSync(dirPath)) {
      console.error(`错误: 目录不存在: ${dirPath}`);
      process.exit(1);
    }
    
    console.log(`处理目录: ${dirPath}\n`);
    
    const result = processDirectory(dirPath, srcDir, options.alias, options.dryRun);
    
    console.log(`\n总计: ${result.files} 个文件, ${result.changes} 处替换`);
  }

  if (options.dryRun) {
    console.log('\n=== DRY RUN 结束 ===');
  }
}

// 运行主函数
if (require.main === module) {
  main();
}

module.exports = {
  getRelativePath,
  processFileContent,
  processDirectory,
};
