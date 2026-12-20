# 文档索引

代码在仓库根目录的 [`backend/`](../backend/) 与 [`frontend/`](../frontend/)，面向使用者的说明在 [`../README.md`](../README.md)。

## 设计文档

| 文档 | 内容 |
|---|---|
| [architecture.md](architecture.md) | 架构说明：任务状态机与转移表、乐观锁接单、Redis 缓存与失效、数据库索引、JWT 权限链路、事务后异步事件 |

## 测试手册

| 文档 | 内容 |
|---|---|
| [tracepulse-error-lab.md](tracepulse-error-lab.md) | `tentative-error` 分支的 TracePulse 异常测试手册：`/__error-lab` 场景、预期结果与验证流程 |

## 实现记录

| 文档 | 内容 |
|---|---|
| [plans/2026-10-30-campushelper-completion.md](plans/2026-10-30-campushelper-completion.md) | 功能收尾阶段的实现计划：分任务步骤、验收断言 |
| [plans/2026-10-30-campushelper-completion-design.md](plans/2026-10-30-campushelper-completion-design.md) | 同一阶段的设计提案：范围、取舍与不做的部分 |

计划文档是**当时**的实施记录，不作为当前契约；当前行为以 `docs/architecture.md` 与代码为准。
