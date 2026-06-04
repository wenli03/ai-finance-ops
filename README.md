# AI Finance Operations Platform

> AI 驱动的企业金融与运营自动化平台 — 全栈工程师 / 架构师面试展示项目

| Stack | Version |
|---|---|
| **Backend** | FastAPI + Celery + PostgreSQL 15 + Redis 7 |
| **Frontend** | React 18 + TypeScript + Vite + Ant Design 5 |
| **AI Engine** | SiliconFlow DeepSeek V4 Pro |
| **OCR** | Tesseract (中英双语离线) |
| **Deploy** | Docker Compose (5 容器) |

---

## 华为 4+1 架构视图

### 1. 逻辑视图 (Logical View)

六个分层模块，通过清晰接口通信：

```
┌───────────────────────────────────────────────┐
│  前端层: React SPA (Welcome│Dashboard│Invoice  │
│  │Finance│Contract│Bot)                  │
├───────────────────────────────────────────────┤
│  API 层: FastAPI 路由 ( 4 模块 × 24 端点 )     │
├───────────────────────────────────────────────┤
│  业务服务层:                                    │
│  InvoiceService  状态机 (7 状态)               │
│  FinanceService  对账 + 报表生成               │
│  ContractService 合同解析 + 审批路由            │
│  BotService      意图识别 + 消息路由            │
├───────────────────────────────────────────────┤
│  AI 引擎层:                                     │
│  AIEngine   extract_json │ classify          │
│             analyze_risk │ detect_intent     │
│  OCREngine  Tesseract PDF / 图片 → 文本        │
├───────────────────────────────────────────────┤
│  任务层: Celery Worker + Celery Beat           │
│  invoice_tasks / finance_tasks / notify_tasks   │
├───────────────────────────────────────────────┤
│  数据层: PostgreSQL 12 表 + JSONB │ Redis 缓存   │
└───────────────────────────────────────────────┘
```

### 2. 进程视图 (Process View)

**发票报销时序：**

```
User ──POST upload──→ Web ──INSERT─────→ PostgreSQL
                      │                    (status=ocr_processing)
                      └──.delay()──→ Worker
                                      │
                                      ├──→ Tesseract OCR ──→ OCR Text
                                      │
                                      └──→ DeepSeek V4 AI ──→ JSON Fields
                                                               │
                                      PostgreSQL ←── UPDATE ───┘
                                      (ai_result, pending_review)

User ──POST confirm──→ Web ──CREATE──→ PostgreSQL (expenses, pending_approval)
User ──POST approve──→ Web ──UPDATE──→ PostgreSQL (status=approved)
```

**定时对账 (Celery Beat 每周一 8:00)：**

```
Celery Beat ──→ Worker ──→ SELECT transactions ──→ PostgreSQL
                             │
                             ├──→ DeepSeek V4: fuzzy matching 逐对比较
                             │    {match, confidence, reason}
                             │
                             PostgreSQL ←── INSERT reconciliation ──┘
                                             └── generate_report() → .xlsx
```

**核心状态机：**

```
发票:  uploading→ocr_processing→ai_extracting→pending_review→pending_approval→approved/rejected
合同:  uploaded→parsing→risk_analyzing→auto_approved (risk<3) | pending_approval (3<=r<7) | pending_legal (r>=7)
```

### 3. 开发视图 (Development View)

```
pro3/
├── fastapi_app/                 # Python 后端（模块化单体）
│   ├── main.py                  # 应用入口 + SPA 托管
│   ├── core/                    # 基础设施 (AI/OCR/DB/Security)
│   │   ├── ai_engine.py         # AI 调用统一封装 (4 方法)
│   │   ├── ocr_engine.py        # Tesseract OCR 封装
│   │   ├── database.py          # SQLAlchemy 异步引擎 + init_db + seed
│   │   └── security.py          # JWT 创建/验证 + bcrypt 密码
│   ├── modules/                 # 4 业务模块
│   │   ├── invoice/             # {models,schemas,service,routes}.py
│   │   ├── finance/             # {models,service,matching,report,routes}.py
│   │   ├── contract/            # {models,service,risk_analyzer,routes}.py
│   │   └── im_bot/              # {models,service,card_builder,routes}.py
│   └── tasks/                   # Celery 异步 + 定时任务
│       ├── celery_app.py        # Celery 实例配置
│       ├── invoice_tasks.py     # process_invoice_ocr / process_invoice_ai
│       ├── finance_tasks.py     # run_weekly_reconciliation / generate_report
│       └── notify_tasks.py      # send_notification
│
├── frontend/                    # React 18 SPA (TypeScript)
│   ├── src/
│   │   ├── App.tsx              # 路由 + 引导系统 + FAB
│   │   ├── index.css            # 自定义设计系统 (6 KB) — Anti-AI-Slop
│   │   ├── api/                 # Axios 层 (invoice/finance/contract/bot)
│   │   ├── pages/               # Welcome + Dashboard + 4 模块 + AI Bot
│   │   ├── components/          # OnboardingTour│EmptyGuide│HelpTip│PageGuide│FAB
│   │   └── types/               # TypeScript 接口定义
│   └── dist/                    # Vite 构建产物
│
├── docs/superpowers/
│   ├── specs/                   # 架构设计文档
│   └── plans/                   # 31 任务实施计划
├── tests/                       # pytest 单元/集成测试
├── Dockerfile + docker-compose.yml
└── browser_screenshots/         # E2E 测试截图 (30+ 张)
```

**模块解耦约定**：每个业务模块统一 4 文件接口：
- `models.py` → SQLAlchemy 表映射
- `schemas.py` → Pydantic 请求/响应验证
- `service.py` → 纯业务逻辑（不依赖 FastAPI）
- `routes.py` → REST 端点 + FastAPI 依赖注入

### 4. 物理视图 (Physical View)

```
┌─────────────────── Docker Network: pro3_default ───────────────────────┐
│                                                                        │
│  ┌──────────┐ ┌──────────┐ ┌──────────┐ ┌──────────┐ ┌──────────┐    │
│  │   web    │ │  worker  │ │   beat   │ │ postgres │ │  redis   │    │
│  │ :8000    │ │  Celery  │ │  Celery  │ │   :5432  │ │  :6379   │    │
│  │ FastAPI  │ │  Worker  │ │  Beat    │ │  Volume  │ │  Cache   │    │
│  │ +React   │ │  异步OCR  │ │  定时调度 │ │ pgdata   │ │  Broker  │    │
│  └──────────┘ └──────────┘ └──────────┘ └──────────┘ └──────────┘    │
│       │            │            │            │            │             │
└───────┼────────────┼────────────┼────────────┼────────────┼─────────────┘
        │                                                               
  外部: SiliconFlow API (api.siliconflow.cn/v1) ← DeepSeek V4 推理
```

| 容器 | CPU/Mem | 职责 |
|---|---|---|
| web | 0.5核/256MB | 处理 HTTP 请求 + 托管 React SPA |
| worker | 1核/512MB | 异步：OCR → AI 提取 → 对账 → 通知 |
| beat | 0.25核/128MB | 定时触发：每周一对账 + 报表 |
| postgres | 1核/512MB | 12 表持久化 + JSONB 半结构化存储 |
| redis | 0.25核/128MB | Celery 消息代理 + 任务结果缓存 |

### 5. 场景视图 (Scenarios / Use Cases)

```
                             ┌──────────────────┐
                    ┌────────┤  UC1: 发票报销    ├────────┐
                    │        │  PDF上传→OCR→AI提取  │        │
                    │        │  →人工复核→审批通过 │        │
                    │        └──────────────────┘        │
                    │                                    │
                    │        ┌──────────────────┐        │
                    ├────────┤  UC2: 财务对账    ├────────┤
         ┌─────┐   │        │  CSV导入→AI匹配    │        │   ┌──────┐
         │ 用户 │───┤        │  →差异报告→P&L导出 │        ├───│ 定时器│
         └─────┘   │        └──────────────────┘        │   └──────┘
                    │                                    │
                    │        ┌──────────────────┐        │
                    ├────────┤  UC3: 合同审批    ├────────┤
                    │        │  上传→AI提取→风险评分 │      │
                    │        │  →自动路由审批      │        │
                    │        └──────────────────┘        │
                    │                                    │
                    │        ┌──────────────────┐        │
                    └────────┤  UC4: AI 助手    ├────────┘
                             │  意图识别→业务查询│
                             │  →卡片回复+通知  │
                             └──────────────────┘
```

---

## 用户操作演示

### 1. Welcome 落地页

![Welcome](browser_screenshots/user_journey/01_welcome_page.png)

首次访问 `/` 展示平台概览：四大核心模块 + "开始使用"引导

### 2. Dashboard 仪表盘

![Dashboard](browser_screenshots/user_journey/02_dashboard.png)

统计概览 + 5 步导览 Tour 自动触发

### 3. 发票报销 - 上传

![Invoice Upload](browser_screenshots/user_journey/03_invoice_upload_result.png)

上传发票文件 → Tesseract OCR → DeepSeek V4 提取 → 返回结果

### 4. 发票列表

![Invoice List](browser_screenshots/user_journey/04_invoice_list.png)

审批通过后的发票列表 — 含空状态 EmptyGuide 引导

### 5. 合同审批 - AI 风险分析

![Contract Risk](browser_screenshots/user_journey/05_contract_risk_results.png)

上传服务协议 → AI 提取 9 类条款 → 风险评分 → 自动路由 pending_legal

### 6. AI 助手对话

![AI Bot](browser_screenshots/user_journey/06_ai_bot_response.png)

"查询发票状态" → 意图识别 query_invoice → 返回卡片

---

## 前端设计系统

### Anti-AI-Slop 规则

| 维度 | AI 默认 | 本平台 |
|---|---|---|
| 颜色 | purple/indigo 渐变 | 单色蓝色深度 (5+ shades) + warm gray |
| 圆角 | 统一 8px | 按钮8px / 输入4px / 表格0px / 徽章pill |
| 字体 | Inter | 系统字体栈 + Georgia 衬线标题 |
| 布局 | 居中对称 | 不对称网格 (60/40)、色块分区、混合卡片 |
| 输入框 | 蓝色对焦环 | 底部边框动画替代 |

### 用户引导体系 (6 组件)

| 组件 | 触发 | 作用 |
|---|---|---|
| **OnboardingTour** | 首次访问自动弹出 | 5 步导览 (仪表盘→发票→财务→合同→AI) |
| **PageGuide** | 每页顶部可折叠 | "如何使用此页面" + 操作步骤 |
| **EmptyGuide** | 数据列表为空时 | "暂无数据" + "快速开始" 按钮 |
| **HelpTip** | 鼠标悬停 ? 图标 | 具体功能说明文字 |
| **FAB** | 右下角常驻 | 上传发票 / 对账 / 合同 / 问 AI 快捷入口 |
| **Welcome** | 首页 `/` | 平台介绍 + 4 模块展示 + CTA |

---

## 技术决策记录

| 决策 | 选择 | 替代方案 | 理由 |
|---|---|---|---|
| Web 框架 | FastAPI | Flask / Django | 异步原生、自动 OpenAPI/Swagger、Pydantic 类型安全 |
| AI 引擎 | SiliconFlow DeepSeek V4 | Claude / GPT-4 | 复用现有 API Key，零额外成本，中文场景优化 |
| OCR 方案 | Tesseract 本地离线 | PaddleOCR / 百度 API | Docker 内置、零边际成本、中英双语 |
| 前端 | React 18 + Vite + Ant Design 5 | Vue / Next.js | 企业组件库丰富、Vite 构建快、中文 locale 内置 |
| 部署 | Docker Compose (5容器) | K8s | MVP 阶段单机即可、本地一键启动、编排清晰 |
| 架构 | 模块化单体 | 微服务 | 模块通过 service 层解耦，可独立拆分为微服务 |

## 自测修复记录 (12 issues)

1. Docker `POSTGRES_HOST=localhost` → `postgres` (compose DNS)
2. `init_db()` 未导入所有模型 → 预导入 + 自动播种 demo user
3. `passlib`/`bcrypt` 5.x 冲突 → 直接使用 `bcrypt` 原生 API
4. invoice upload 缺失 Celery OCR 触发 → 添加 `.delay()` 调用
5. invoice/contract approve 的 Form+JSON body 冲突 → 纯 JSON API
6. contract upload 不支持 `.txt` → 添加纯文本读取分支
7. contract 响应缺失 `risk_score` → 补充返回字段
8. finance CSV 日期类型错误 → `_parse_date()` 多格式适配
9. Pydantic `class Config` 弃用 → `model_config = ConfigDict`
10. Bot body 解析失败 → `Body(embed=True)`
11. 前端 AI 味道 → 创建 frontend-pro skill + 重构 CSS 6KB
12. 缺少用户引导 → 6 组件引导体系

## E2E 测试

| 类型 | 通过率 | 工具 |
|---|---|---|
| 单元测试 | 4/4 | pytest |
| API 端点 | 24/24 | httpx |
| 浏览器 E2E | 26/26 | Playwright |
| 用户模拟 | 6/6 截图 | Playwright |

---

## 演示方式

### 推荐：本地一键启动（30 秒）

面试官可直接在本地体验完整平台：

```bash
git clone https://github.com/wenli03/ai-finance-ops.git && cd pro3
cp .env.example .env          # 编辑填入 SILICONFLOW_API_KEY
docker compose up -d           # 启动 5 容器
docker compose exec web python -m fastapi_app.cli init-db
start http://localhost:8000    # 浏览器打开
```

启动后立即看到 **Welcome 落地页** → 点击"开始使用" → **Onboarding Tour 5 步导览** → 完整操作所有模块。

### 备选：查看操作截图

模拟用户完整操作流程的截图，展示平台从登录到审批的全链路：

| # | 场景 | 截图 |
|---|---|---|
| 1 | Welcome 落地页 | `browser_screenshots/user_journey/01_welcome_page.png` |
| 2 | Dashboard + Tour 导览 | `browser_screenshots/user_journey/02_dashboard.png` |
| 3 | 发票上传结果 | `browser_screenshots/user_journey/03_invoice_upload_result.png` |
| 4 | 发票列表（审批后） | `browser_screenshots/user_journey/04_invoice_list.png` |
| 5 | 合同 AI 风险分析 | `browser_screenshots/user_journey/05_contract_risk_results.png` |
| 6 | AI 助手对话 | `browser_screenshots/user_journey/06_ai_bot_response.png` |

> 全部截图由 Playwright 自动化抓取，反映真实用户操作结果。

### 运行自动化测试

```bash
pytest tests/ -v                    # 单元测试 4/4
python tests/browser_test.py        # Playwright E2E 26/26 通过

## 启动

```bash
# 1. 配置 API Key
echo "SILICONFLOW_API_KEY=sk-your-key" > .env

# 2. 启动全部服务
docker compose up -d

# 3. 初始化数据库 (含 demo 用户)
docker compose exec web python -m fastapi_app.cli init-db

# 4. 访问 http://localhost:8000/
```

## 技术栈总览

| 分类 | 技术 |
|---|---|
| 语言 | Python 3.12 + TypeScript |
| 后端框架 | FastAPI + Uvicorn |
| AI 推理 | SiliconFlow OpenRouter (DeepSeek V4) |
| OCR | Tesseract (chi_sim + eng) |
| 数据库 | PostgreSQL 15 + JSONB |
| ORM | SQLAlchemy 2.0 (async) |
| 任务队列 | Celery + Redis |
| 前端框架 | React 18 + Vite |
| UI 组件库 | Ant Design 5 (深度定制) |
| 容器化 | Docker Compose (5 容器) |
| 测试 | pytest + httpx + Playwright |

## 开发过程

```
需求发现 → Brainstorming (4轮) → 架构设计文档 → 实施计划 (31 tasks)
    → Subagent 驱动开发 (5 阶段) → 自测修复 (12 bugs)
    → 前端 React 重构 → Anti-AI-Slop 设计 → 用户引导体系 (6 组件)
```

## 封装的 opencode Skill

| Skill | 用途 |
|---|---|
| `camoufox-scraper` | 双引擎反检测抓取（Botasaurus + Camoufox）| 穿透 Cloudflare/DataDome |
| `frontend-pro` | 消除 AI 生成前端痕迹 | 设计规则 + 组件深度 + 人化检测清单 |
