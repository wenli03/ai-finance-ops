# AI 金融与运营自动化平台 — 设计文档

> 版本：v1.0 | 日期：2026-06-04

## 1. 项目概述

构建一个 AI 驱动的企业金融与运营流程自动化平台，替代财务/运营团队中的手动重复工作。

### 1.1 核心目标

- 发票报销全流程自动化
- 财务对账与智能报表生成
- 合同审批智能流水线
- 飞书/钉钉机器人集成

### 1.2 技术选型

| 层级 | 选型 | 理由 |
|---|---|---|
| Web 框架 | FastAPI (Python 3.10+) | 异步原生、自动 OpenAPI |
| AI 引擎 | SiliconFlow DeepSeek V4 Pro | 现有 API Key |
| 任务队列 | Celery + Redis | 异步处理 |
| 数据库 | PostgreSQL 15 | JSONB、全文搜索 |
| 部署 | Docker Compose | 5 容器一键 |

## 2. 项目结构

`
fastapi_app/
├── main.py
├── config.py
├── core/
│   ├── ai_engine.py
│   ├── ocr_engine.py
│   ├── database.py
│   └── security.py
├── modules/
│   ├── invoice/    (routes/models/service/schemas)
│   ├── finance/    (routes/models/service/matching/report)
│   ├── contract/   (routes/models/service/risk_analyzer)
│   └── im_bot/     (routes/service/card_builder)
├── tasks/
│   ├── invoice_tasks.py
│   ├── finance_tasks.py
│   └── notify_tasks.py
├── web/            (Jinja2 templates + static)
└── tests/
`

## 3. 模块设计

### 3.1 发票报销

上传PDF/图片 -> Tesseract OCR -> AI结构化 -> 人工复核 -> 审批

API: POST upload | GET {id} | POST {id}/confirm | POST {id}/approve | GET list

### 3.2 财务对账

CSV导入 -> AI fuzzy matching -> 差异检测 -> 报表(PnL/现金流)

API: POST upload-source | POST reconcile | GET reconciliation/{id} | GET report/{type}

### 3.3 合同审批

上传DOCX/PDF -> AI条款提取 -> 风险评分 -> 路由审批

审批路由: risk<3自动, 3-7经理, >=7法务+总监

### 3.4 IM机器人

飞书Webhook -> AI意图识别 -> 业务路由 -> 卡片回复

## 4. 数据库 (12张表)

users, invoices, expenses, data_sources, transactions,
reconciliations, reconciliation_matches, reports,
contracts, approvals, notifications, audit_logs

## 5. AI引擎

SiliconFlow openai-compatible API | Model: DeepSeek-V4-Pro
temperature=0.1 | max_tokens=4096 | max retries=3

OCR: Tesseract (chi_sim + eng)

## 6. 部署

Docker Compose 5容器: web/worker/beat/postgres/redis

## 7. 里程碑

P0 基础设施 -> P1 发票 -> P2 对账 -> P3 合同 -> P4 IM -> P5 前端
