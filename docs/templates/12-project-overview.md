# Project overview: Korean App

_One living page that describes the whole project as it is today. It is the entry point and the source of truth for the big picture. Detailed designs stay in the Solution Designs, single decisions in ADRs, requirements in the PRDs and stories; the overview links to them and must never contradict them. Kept up to date by the `learning-notes` agent after every story. Lives in Confluence, space `SD`, folder "Learning Notes"; its link is in `docs/learning/README.md`._

_**Language:** body in **Vietnamese**; code, commands, paths, tool names and technical terms stay in English._

_**Mobile-friendly rules** (the product owner reads it in the Confluence mobile app):_
- _Tables have at most 4 columns, and cells hold short phrases (put long explanations in a paragraph under the table)._
- _Diagrams are narrow text diagrams (≤ 45 characters wide) in a code block, or numbered lists; no Mermaid (Confluence does not render it)._
- _Short sections, each starting with a one-line summary; headings are numbered so the outline works as a menu._

## Sections (Vietnamese headings, in this order)

| # | Heading | What it holds |
|---|---|---|
| 0 | Thông tin trang | Status, last updated, which story last changed it, how to read (links to Solution Designs, ADRs, learning notes) |
| 1 | Dự án là gì | Goal, users, the "practice project" goals (AI, testing, CI/CD, near-zero cost) |
| 2 | Trạng thái hiện tại | Features and stories: done / in PR / to do |
| 3 | Kiến trúc tổng quan | Text diagram of the whole system and a short walkthrough |
| 4 | Các thành phần và vai trò | Every running application or service and what it does |
| 5 | Giao thức giao tiếp | Who talks to whom, over which protocol, for what |
| 6 | Dữ liệu | Tables, ownership, how data is created |
| 7 | Bảo mật | Auth, RLS and grants, secrets, ground rules |
| 8 | Công nghệ và công cụ | Stack by group, with status (in use / planned) |
| 9 | Môi trường | Local, CI, Vercel preview, staging, production |
| 10 | Quy trình phát triển | Jira → story → Solution Design → PRP → code → review → learning note → PR → CI → merge; conventions |
| 11 | Kiểm thử | Test levels, where they live, when they run |
| 12 | CI/CD | Pipeline jobs and the merge gate |
| 13 | Quyết định quan trọng | ADRs and key product/architecture decisions, with links |
| 14 | Lệnh thường dùng | Commands that work today |
| 15 | Việc còn mở và rủi ro | Open items, blockers, known risks |
| 16 | Thuật ngữ | Glossary of terms used on the page |
| 17 | Lịch sử cập nhật | Date, story, what changed |
