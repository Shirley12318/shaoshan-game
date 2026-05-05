# 红色足迹：韶山之旅

一款以韶山红色文化为核心的教育游戏，融合大富翁玩法与分支叙事选择机制。

## 项目简介

在这个游戏中，玩家将扮演一名"红色传承人"，通过掷骰子在棋盘上移动，每到达一个位置会触发关于韶山红色文化的历史场景、人物故事或知识问答。玩家在做出选择的过程中学习韶山红色文化和知识。

## 技术栈

- **前端**: HTML5 + CSS3 + JavaScript
- **后端**: Python Flask
- **数据库**: SQLite
- **主题色彩**: 珊瑚红(#FF6B6B)、橙色(#FFA07A)

## 快速开始

### 1. 安装依赖

```bash
cd backend
pip install -r requirements.txt
```

### 2. 启动后端服务器

```bash
cd backend
python run.py
```

服务器将在 http://localhost:5000 启动

### 3. 打开游戏

在浏览器中打开 http://localhost:5000 即可开始游戏

## 游戏玩法

### 棋盘移动
- 点击"掷骰子"按钮或点击骰子图标
- 骰子会随机产生1-6点
- 玩家根据骰子点数在棋盘上移动

### 格子类型
- 🔴 **历史事件格（红色）**: 触发韶山历史故事
- 🟠 **知识问答格（橙色）**: 回答问题获得金币/经验
- 🟡 **机遇格（黄色）**: 随机事件（奖励/惩罚）
- 🟢 **安全格（绿色）**: 休息点，恢复体力
- 🟠 **特殊格（橙色）**: 触发重要历史节点

### 玩家属性
- 🪙 **金币**: 用于购买道具、解锁剧情
- ⭐ **经验值**: 代表对红色文化的理解程度
- ❤️ **体力**: 限制每回合行动次数
- 🏅 **声望**: 影响NPC对话和结局

### 知识问答
题目分为以下类别：
- 历史知识
- 人物识别
- 地点认知
- 精神传承

难度分为：简单、中等、困难

### 分支叙事
每个历史事件有2-3个选择分支，选择会影响：
- 金币增减
- 经验增减
- 剧情走向

## 项目结构

```
├── backend/
│   ├── app.py              # Flask应用主文件
│   ├── config.py           # 配置文件
│   ├── run.py              # 启动文件
│   ├── data_loader.py      # 数据初始化
│   ├── models/             # 数据模型
│   │   ├── player.py
│   │   ├── question.py
│   │   ├── story_event.py
│   │   └── location.py
│   └── routes/             # API路由
│       ├── player_routes.py
│       ├── game_routes.py
│       ├── question_routes.py
│       └── story_routes.py
├── frontend/
│   ├── index.html          # 主页面
│   ├── css/
│   │   └── style.css       # 样式文件
│   └── js/
│       ├── game-api.js          # API客户端
│       ├── game.js         # 游戏逻辑
│       ├── ui.js           # UI控制器
│       └── app.js          # 应用入口
├── SPEC.md                 # 规格说明文档
├── tasks.md                # 任务分解文档
└── checklist.md            # 检查清单文档
```

## API接口

### 玩家管理
- `POST /api/player/create` - 创建玩家
- `GET /api/player/{id}` - 获取玩家信息
- `PUT /api/player/{id}` - 更新玩家数据

### 游戏核心
- `POST /api/game/roll` - 掷骰子
- `GET /api/game/board` - 获取棋盘状态
- `POST /api/game/move/{player_id}` - 移动玩家

### 知识问答
- `GET /api/question/random` - 获取随机题目
- `POST /api/question/answer` - 提交答案

### 剧情系统
- `GET /api/story/event/{event_id}` - 获取事件详情
- `POST /api/story/choice` - 提交选择

## 数据内容

游戏包含丰富的韶山红色文化内容：

### 地点（8个）
1. 毛泽东故居
2. 韶山学校
3. 韶山烈士陵园
4. 滴水洞
5. 韶山毛氏宗祠
6. 银田寺
7. 风云亭
8. 青年水库

### 知识问答（50+题）
涵盖历史、人物、地点、精神传承四大类别

### 剧情事件（20个）
包括童年韶山、求学之路、革命征程、伟人风范四大系列

## 开发团队

韶山红色文化游戏开发团队

## 许可证

MIT License
