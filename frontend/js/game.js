class Game {
    constructor() {
        this.api = new GameAPI();
        this.playerId = null;
        this.player = null;
        this.board = null;
        this.currentQuestionIndex = 0;
        this.totalQuestions = 3;
        this.questions = [];
        this.answeredCorrectly = 0;
        this.answeredWrong = 0;
    }

    async init() {
        const storedPlayerId = localStorage.getItem('shaoshan_player_id');
        
        if (storedPlayerId) {
            const result = await this.api.getPlayer(storedPlayerId);
            if (result.player) {
                this.playerId = storedPlayerId;
                this.player = result.player;
                await this.loadBoard();
                return true;
            }
        }

        const name = prompt('请输入你的游戏名称：');
        if (!name) {
            alert('请输入游戏名称');
            return false;
        }

        const result = await this.api.createPlayer(name);
        if (result.player) {
            this.playerId = result.player.id.toString();
            this.player = result.player;
            localStorage.setItem('shaoshan_player_id', this.playerId);
            await this.loadBoard();
            return true;
        }

        return false;
    }

    async loadBoard() {
        const result = await this.api.getBoard();
        if (result.board) {
            this.board = result.board;
        }
    }

    async refreshPlayer() {
        const result = await this.api.getPlayer(this.playerId);
        if (result.player) {
            this.player = result.player;
        }
    }

    async rollDice() {
        const result = await this.api.rollDice();
        return result;
    }

    async movePlayer(diceValue) {
        const result = await this.api.movePlayer(this.playerId, diceValue);
        if (result.player) {
            this.player = result.player;
        }
        return result;
    }

    async resetGame(resetAll = false) {
        const result = await this.api.resetGame(this.playerId, resetAll);
        if (result.player) {
            this.player = result.player;
        }
        return result;
    }

    async startQuestionRound() {
        this.currentQuestionIndex = 0;
        this.answeredCorrectly = 0;
        this.answeredWrong = 0;
        
        const result = await this.api.getRandomQuestion(this.totalQuestions);
        if (result.questions) {
            this.questions = result.questions;
        }
    }

    async submitAnswer(questionId, answer) {
        const result = await this.api.submitAnswer(this.playerId, questionId, answer);
        if (result.player) {
            this.player = result.player;
        }
        
        if (result.is_correct) {
            this.answeredCorrectly++;
        } else {
            this.answeredWrong++;
        }
        
        this.currentQuestionIndex++;
        return result;
    }

    hasNextQuestion() {
        return this.currentQuestionIndex < this.questions.length;
    }

    getCurrentQuestion() {
        if (this.hasNextQuestion()) {
            return this.questions[this.currentQuestionIndex];
        }
        return null;
    }

    async getEvent(eventId) {
        const result = await this.api.getEvent(eventId, this.playerId);
        return result;
    }

    async makeChoice(eventId, choiceIndex) {
        const result = await this.api.makeChoice(this.playerId, eventId, choiceIndex);
        if (result.player) {
            this.player = result.player;
        }
        return result;
    }

    async getRandomEvent() {
        const result = await this.api.getAllEvents();
        if (result.events && result.events.length > 0) {
            const unlockedEvents = result.events.filter(e => e.required_experience <= this.player.experience);
            if (unlockedEvents.length > 0) {
                const randomIndex = Math.floor(Math.random() * unlockedEvents.length);
                return unlockedEvents[randomIndex];
            }
        }
        return null;
    }
}
