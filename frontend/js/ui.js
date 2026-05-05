class GameUI {
    constructor(game) {
        this.game = game;
        this.initElements();
        this.initEventListeners();
    }

    initElements() {
        this.playerInfo = document.getElementById('player-info');
        this.board = document.getElementById('game-board');
        this.playerMarker = document.getElementById('player-marker');
        this.rollBtn = document.getElementById('roll-btn');
        this.questionBtn = document.getElementById('question-btn');
        this.storyBtn = document.getElementById('story-btn');
        this.resetBtn = document.getElementById('reset-btn');
        this.dice = document.getElementById('dice');
        this.diceValue = document.getElementById('dice-value');
        this.eventMessage = document.getElementById('event-message');
        
        this.modalOverlay = document.getElementById('modal-overlay');
        this.modal = document.getElementById('modal');
        this.modalTitle = document.getElementById('modal-title');
        this.modalBody = document.getElementById('modal-body');
        this.modalFooter = document.getElementById('modal-footer');
        this.modalClose = document.getElementById('modal-close');
        
        this.questionModalOverlay = document.getElementById('question-modal-overlay');
        this.questionModal = document.getElementById('question-modal');
        this.questionModalClose = document.getElementById('question-modal-close');
        this.questionBody = document.getElementById('question-body');
        this.questionFooter = document.getElementById('question-footer');
        this.questionProgressText = document.getElementById('question-progress-text');
        this.questionProgressFill = document.getElementById('question-progress-fill');
        
        this.storyModalOverlay = document.getElementById('story-modal-overlay');
        this.storyModal = document.getElementById('story-modal');
        this.storyModalClose = document.getElementById('story-modal-close');
        this.storyTitle = document.getElementById('story-title');
        this.storyBody = document.getElementById('story-body');
        this.storyFooter = document.getElementById('story-footer');
    }

    initEventListeners() {
        this.rollBtn.addEventListener('click', () => this.handleRoll());
        this.questionBtn.addEventListener('click', () => this.handleQuestion());
        this.storyBtn.addEventListener('click', () => this.handleStory());
        this.resetBtn.addEventListener('click', () => this.handleReset());
        
        this.modalClose.addEventListener('click', () => this.closeModal());
        this.questionModalClose.addEventListener('click', () => this.closeQuestionModal());
        this.storyModalClose.addEventListener('click', () => this.closeStoryModal());
    }

    updatePlayerDisplay() {
        if (!this.game.player) return;
        
        const statValues = {
            gold: this.game.player.gold,
            exp: this.game.player.experience,
            energy: this.game.player.energy,
            rep: this.game.player.reputation,
            pos: this.game.player.position + 1
        };
        
        Object.keys(statValues).forEach(key => {
            const element = this.playerInfo.querySelector(`.stat-value.${key}`);
            if (element) {
                element.textContent = statValues[key];
            }
        });
    }

    renderBoard() {
        if (!this.game.board) return;

        this.board.innerHTML = '';

        this.game.board.forEach((cell, index) => {
            const cellElement = document.createElement('div');
            cellElement.className = `cell ${cell.type}`;
            cellElement.innerHTML = `
                <span class="cell-number">${index + 1}</span>
                <span>${this.getCellIcon(cell.type)}</span>
            `;

            // 修正：使用减1还是直接比较？根据你的后端决定，这里假设 position 是0-based
            if (index === this.game.player.position) {
                cellElement.classList.add('current');
            }

            this.board.appendChild(cellElement);
        });

        // 如果不想显示小人，注释掉下一行
        // this.updatePlayerMarker();
    }

    getCellIcon(type) {
        const icons = {
            history: '📜',
            question: '❓',
            opportunity: '⭐',
            safe: '🏠',
            special: '🌟'
        };
        return icons[type] || '🔴';
    }

    updatePlayerMarker() {
        if (!this.game.player) return;

        const position = this.game.player.position;
        const cellSize = 60;
        const gap = 5;
        const padding = 15;

        // 根据你的后端数据形式调整。假设 position 是 0-based
        const row = Math.floor(position / 10);
        const col = position % 10;

        const x = padding + col * (cellSize + gap) + cellSize / 2 - 15;
        const y = padding + row * (cellSize + gap) + cellSize / 2 - 15;

        this.playerMarker.style.left = `${x}px`;
        this.playerMarker.style.top = `${y}px`;
    }

    async handleRoll() {
        if (!this.game.player || this.game.player.energy < 10) {
            this.showMessage('体力不足，无法移动！', 'danger');
            return;
        }

        this.rollBtn.disabled = true;
        try {
            const rollResult = await this.game.rollDice();
            this.dice.textContent = '🎲';
            this.diceValue.textContent = rollResult.dice_value;

            await new Promise(resolve => setTimeout(resolve, 600));

            const moveResult = await this.game.movePlayer(rollResult.dice_value);

            if (moveResult.error) {
                this.showMessage(moveResult.error, 'danger');
            } else {
                this.updatePlayerDisplay();
                this.renderBoard();

                if (rollResult.is_combo) {
                    this.showMessage(`连击！连续 ${rollResult.combo_count} 次相同点数！`, 'warning');
                }

                await this.handleCellEvent(moveResult.cell);
            }
        } catch (error) {
            console.error('掷骰子过程出错:', error);
            this.showMessage('操作失败，请刷新页面重试', 'danger');
        } finally {
            this.rollBtn.disabled = false;
        }
    }

    async handleCellEvent(cell) {
        // 如果没有 cell 信息，尝试从 board 获取
        if (!cell && this.game.board && this.game.player) {
            cell = this.game.board[this.game.player.position];
        }
        if (!cell) {
            console.warn('无法获取格子信息');
            return;
        }

        switch (cell.type) {
            case 'history':
                this.showMessage(`历史事件格！${cell.name}`, 'info');
                await this.showRandomStory();
                break;
            case 'question':
                this.showMessage(`知识问答格！${cell.name}`, 'info');
                await this.handleQuestion();
                break;
            case 'opportunity':
                this.showOpportunity();
                break;
            case 'safe':
                // 修复：使用 this.game，不是全局 game
                await this.game.api.updatePlayer(this.game.playerId, {
                    energy: Math.min(100, this.game.player.energy + 20)
                });
                await this.game.refreshPlayer();
                this.updatePlayerDisplay();
                this.showMessage('这是一个安全格，你可以在这里休息一下，恢复20点体力！', 'success');
                break;
            case 'special':
                this.showSpecialEvent();
                break;
            default:
                console.log('普通格子', cell);
        }
    }

    async handleQuestion() {
        await this.game.startQuestionRound();
        this.showQuestionModal();
    }

    showQuestionModal() {
        if (!this.game.hasNextQuestion()) {
            this.closeQuestionModal();
            return;
        }

        const question = this.game.getCurrentQuestion();
        if (!question) return;

        this.updateQuestionProgress();

        let html = `<p style="font-size: 16px; line-height: 1.6; margin-bottom: 20px;">${question.question}</p>`;

        question.options.forEach((option, index) => {
            html += `<button class="question-option" data-index="${index}">${String.fromCharCode(65 + index)}. ${option}</button>`;
        });

        this.questionBody.innerHTML = html;
        this.questionFooter.innerHTML = '';

        this.questionModalOverlay.classList.add('active');

        const options = this.questionBody.querySelectorAll('.question-option');
        options.forEach(option => {
            option.addEventListener('click', async (e) => {
                const selectedIndex = parseInt(e.target.dataset.index);
                options.forEach(opt => opt.disabled = true);

                const result = await this.game.submitAnswer(question.id, selectedIndex);

                if (result.is_correct) {
                    e.target.classList.add('correct');
                    this.showMessage('回答正确！', 'success');
                } else {
                    e.target.classList.add('wrong');
                    const correctOption = this.questionBody.querySelector(`.question-option[data-index="${result.correct_answer}"]`);
                    if (correctOption) correctOption.classList.add('correct');
                    this.showMessage('回答错误！', 'danger');
                }

                if (result.explanation) {
                    this.questionFooter.innerHTML = `<div class="knowledge-box">📚 ${result.explanation}</div>`;
                }

                setTimeout(() => {
                    if (this.game.hasNextQuestion()) {
                        this.showQuestionModal();
                    } else {
                        this.showQuestionResult();
                    }
                }, 1500);
            });
        });
    }

    updateQuestionProgress() {
        const current = this.game.currentQuestionIndex + 1;
        const total = this.game.totalQuestions;
        this.questionProgressText.textContent = `第 ${current} / ${total} 题`;
        this.questionProgressFill.style.width = `${(current / total) * 100}%`;
    }

    showQuestionResult() {
        const correct = this.game.answeredCorrectly;
        const wrong = this.game.answeredWrong;
        const total = this.game.totalQuestions;

        let html = `
            <div class="result-box">
                <p style="font-size: 18px; font-weight: 600; margin-bottom: 15px;">本轮问答结束！</p>
                <p>答对：${correct} 题</p>
                <p>答错：${wrong} 题</p>
                <p>正确率：${Math.round((correct / total) * 100)}%</p>
            </div>
        `;

        this.questionBody.innerHTML = html;
        this.questionFooter.innerHTML = '<button class="btn btn-primary" id="close-question-result">返回游戏</button>';

        document.getElementById('close-question-result').addEventListener('click', () => {
            this.closeQuestionModal();
        });
    }

    closeQuestionModal() {
        this.questionModalOverlay.classList.remove('active');
        this.updatePlayerDisplay();
    }

    async handleStory() {
        await this.showRandomStory();
    }

    async showRandomStory() {
        const event = await this.game.getRandomEvent();
        if (!event) {
            this.showMessage('暂无可解锁的剧情事件', 'warning');
            return;
        }
        this.showStoryModal(event);
    }

    showStoryModal(event) {
    // 获取选项（可能不存在）
    const choices = event.choices || event.options;

    // 情况1：有选项数组 → 显示可交互的选项按钮
    if (choices && Array.isArray(choices) && choices.length > 0) {
        this.storyTitle.textContent = event.title;
        let html = `<p style="font-size: 16px; line-height: 1.8; margin-bottom: 20px;">${event.description}</p>`;
        choices.forEach((choice, index) => {
            html += `<button class="story-choice" data-index="${index}">${choice.text}</button>`;
        });
        this.storyBody.innerHTML = html;
        this.storyFooter.innerHTML = '';

        this.storyModalOverlay.classList.add('active');

        const choiceButtons = this.storyBody.querySelectorAll('.story-choice');
        choiceButtons.forEach(btn => {
            btn.addEventListener('click', async (e) => {
                const selectedIndex = parseInt(e.target.dataset.index);
                choiceButtons.forEach(ch => ch.disabled = true);

                const result = await this.game.makeChoice(event.id, selectedIndex);

                let resultHtml = `<div class="result-box"><p>${result.choice_result}</p></div>`;
                if (result.knowledge) {
                    resultHtml += `<div class="knowledge-box">📚 ${result.knowledge}</div>`;
                }
                if (result.rewards) {
                    resultHtml += '<div class="rewards-box">';
                    const rewards = result.rewards;
                    if (rewards.gold !== 0) resultHtml += `<div class="reward-item">💰 ${rewards.gold > 0 ? '+' : ''}${rewards.gold}</div>`;
                    if (rewards.experience !== 0) resultHtml += `<div class="reward-item">📊 ${rewards.experience > 0 ? '+' : ''}${rewards.experience}</div>`;
                    if (rewards.energy !== 0) resultHtml += `<div class="reward-item">💪 ${rewards.energy > 0 ? '+' : ''}${rewards.energy}</div>`;
                    if (rewards.reputation !== 0) resultHtml += `<div class="reward-item">⭐ ${rewards.reputation > 0 ? '+' : ''}${rewards.reputation}</div>`;
                    resultHtml += '</div>';
                }

                this.storyBody.innerHTML = resultHtml;
                this.storyFooter.innerHTML = '<button class="btn btn-primary" id="close-story-result">继续游戏</button>';
                document.getElementById('close-story-result').addEventListener('click', () => {
                    this.closeStoryModal();
                });
                this.updatePlayerDisplay();
            });
        });
    }
    // 情况2：没有选项 → 纯文本事件，只显示描述和关闭按钮
    else {
        this.storyTitle.textContent = event.title;
        this.storyBody.innerHTML = `<p style="font-size: 16px; line-height: 1.8; margin-bottom: 20px;">${event.description}</p>`;
        this.storyFooter.innerHTML = '<button class="btn btn-primary" id="close-story-text">关闭</button>';
        this.storyModalOverlay.classList.add('active');

        const closeBtn = document.getElementById('close-story-text');
        if (closeBtn) {
            closeBtn.addEventListener('click', () => this.closeStoryModal());
        } else {
            // 防止 DOM 未及时渲染
            setTimeout(() => {
                const btn = document.getElementById('close-story-text');
                if (btn) btn.addEventListener('click', () => this.closeStoryModal());
            }, 50);
        }
    }
}

    closeStoryModal() {
        this.storyModalOverlay.classList.remove('active');
        this.updatePlayerDisplay();
    }

    showOpportunity() {
        const isGood = Math.random() > 0.4;

        if (isGood) {
            const gold = Math.floor(Math.random() * 30) + 20;
            const exp = Math.floor(Math.random() * 20) + 10;

            this.modalTitle.textContent = '⭐ 机遇事件';
            this.modalBody.innerHTML = `<p>你发现了一个隐藏的宝藏！获得 ${gold} 金币和 ${exp} 经验！</p>`;
            this.modalFooter.innerHTML = '<button class="btn btn-primary" id="claim-reward">领取奖励</button>';

            this.modalOverlay.classList.add('active');

            document.getElementById('claim-reward').addEventListener('click', async () => {
                await this.game.api.updatePlayer(this.game.playerId, {
                    gold: this.game.player.gold + gold,
                    experience: this.game.player.experience + exp
                });
                await this.game.refreshPlayer();
                this.updatePlayerDisplay();
                this.closeModal();
            });
        } else {
            const goldLoss = Math.floor(Math.random() * 20) + 10;

            this.modalTitle.textContent = '⚠️ 意外事件';
            this.modalBody.innerHTML = `<p>你遇到了一个小麻烦，损失了 ${goldLoss} 金币！</p>`;
            this.modalFooter.innerHTML = '<button class="btn btn-primary" id="accept-loss">接受</button>';

            this.modalOverlay.classList.add('active');

            document.getElementById('accept-loss').addEventListener('click', async () => {
                await this.game.api.updatePlayer(this.game.playerId, {
                    gold: Math.max(0, this.game.player.gold - goldLoss)
                });
                await this.game.refreshPlayer();
                this.updatePlayerDisplay();
                this.closeModal();
            });
        }
    }

    showSpecialEvent() {
        const events = [
            { title: '🌟 特殊奖励', message: '恭喜！你获得了双倍经验加成！', reward: { experience: 50 } },
            { title: '🌟 幸运时刻', message: '运气真好！获得了100金币！', reward: { gold: 100 } },
            { title: '🌟 声望提升', message: '你的声望得到了提升！', reward: { reputation: 20 } },
            { title: '🌟 体力恢复', message: '你发现了一处温泉，体力完全恢复！', reward: { energy: 100 } }
        ];

        const randomEvent = events[Math.floor(Math.random() * events.length)];

        this.modalTitle.textContent = randomEvent.title;
        this.modalBody.innerHTML = `<p>${randomEvent.message}</p>`;
        this.modalFooter.innerHTML = '<button class="btn btn-primary" id="claim-special">领取</button>';

        this.modalOverlay.classList.add('active');

        document.getElementById('claim-special').addEventListener('click', async () => {
            await this.game.api.updatePlayer(this.game.playerId, {
                gold: this.game.player.gold + (randomEvent.reward.gold || 0),
                experience: this.game.player.experience + (randomEvent.reward.experience || 0),
                energy: Math.min(100, this.game.player.energy + (randomEvent.reward.energy || 0)),
                reputation: this.game.player.reputation + (randomEvent.reward.reputation || 0)
            });
            await this.game.refreshPlayer();
            this.updatePlayerDisplay();
            this.closeModal();
        });
    }

    closeModal() {
        this.modalOverlay.classList.remove('active');
    }

    async handleReset() {
        if (confirm('确定要重置游戏吗？所有进度将丢失！')) {
            await this.game.resetGame(true);
            this.renderBoard();
            this.updatePlayerDisplay();
            this.showMessage('游戏已重置！', 'success');
        }
    }

    showMessage(message, type = 'info') {
        this.eventMessage.textContent = message;
        this.eventMessage.className = `event-message ${type}`;

        setTimeout(() => {
            this.eventMessage.className = 'event-message';
        }, 3000);
    }
}