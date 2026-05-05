let game;
let gameUI;

async function init() {
    game = new Game();
    gameUI = new GameUI(game);
    
    const success = await game.init();
    
    if (success) {
        gameUI.updatePlayerDisplay();
        gameUI.renderBoard();
        gameUI.showMessage('欢迎来到红色足迹：韶山之旅！🎮', 'success');
    } else {
        alert('游戏初始化失败，请刷新页面重试！');
    }
}

document.addEventListener('DOMContentLoaded', init);

window.addEventListener('beforeunload', () => {
    if (game && game.playerId) {
        localStorage.setItem('shaoshan_player_id', game.playerId);
    }
});
