## 项目名称
AI Finance Operations Platform"
## 项目地址
https://github.com/wenli03/ai-finance-ops"
## 项目描述
"从 Freelancer.com 实时采集的 5000+ 项目中识别预算最高的企业需求（$8,051），完整实现 AI 驱动的企业金融与运营自动化平台。覆盖发票报销 OCR+AI 提取、财务对账 fuzzy matching、合同条款风险评分、飞书 IM 机器人 4 大模块。"
## 技术栈
"后端：Python 3.12 / FastAPI / SQLAlchemy 2.0 async / Celery / PostgreSQL 15 + JSONB / Redis / Tesseract OCR\n前端：React 18 / TypeScript / Vite / Ant Design 5 (深度自定义设计系统) / Playwright E2E\nAI：SiliconFlow DeepSeek V4 Pro (Prompt Engineering 4 类任务)\n部署：Docker Compose 6 容器编排"
## 核心职责
"- 架构设计：华为 4+1 视图（逻辑/进程/开发/物理/场景），6 层分层架构，12 表数据模型\n- 后端开发：FastAPI 异步 REST API (24 端点)，Celery 异步任务+定时调度，AI 引擎统一封装\n- 前端开发：React SPA + Ant Design 深度定制，消除 AI 生成痕迹的设计系统 (CSS 0.14KB→6.05KB)\n- 用户引导：6 组件引导体系 (OnboardingTour/EmptyGuide/HelpTip/PageGuide/FAB/Welcome)\n- 测试：pytest 单元测试 + httpx API 测试 + Playwright 浏览器 E2E (26/26 全部通过)\n- DevOps：Docker Compose 一键部署，多阶段 Dockerfile，环境变量管理，数据库自动播种\n- 自测修复：模拟真实用户操作发现并修复 12 个 bug（passlib/bcrypt 冲突、CSV 日期类型、Pydantic V2 弃用等）"
## 项目亮点
"1. 反爬采集获取真实需求：自研 camoufox-scraper skill（Botasaurus + Camoufox 双引擎），成功穿透 Freelancer.com Cloudflare JS Challenge 防护\n2. AI Prompt Engineering：针对 4 类企业场景（发票提取/对账匹配/风险评估/意图识别）设计专用 Prompt 模板，temperature=0.1 确定性输出\n3. 前端 Anti-AI-Slop：创建 frontend-pro skill，定义 8 项反 AI 痕迹规则（禁用紫色渐变/Inter 字体/统一圆角），每个组件至少 3 层自定义深度\n4. 完整问题排查记录：12 条自测修复记录含根因分析和解决方案\n5. opencode 技能封装：将前端设计和反爬能力封装为 2 个可复用的 opencode skill"
