// 游戏主逻辑
class MochaGame {
    constructor() {
        this.playerGold = 100;
        this.currentLevel = 1;
        this.unlockedLevel = 1;
        this.ownedCards = [...STARTER_DECK];
        this.deck = [...STARTER_DECK];
        
        // 战斗状态
        this.inBattle = false;
        this.playerHp = 100;
        this.playerMaxHp = 100;
        this.playerEnergy = 3;
        this.playerMaxEnergy = 3;
        this.playerArmor = 0;
        this.hand = [];
        this.drawPile = [];
        this.discardPile = [];
        this.enemy = null;
        this.turnCount = 1;
        this.isPlayerTurn = true;
        
        // 状态效果
        this.playerEffects = {
            poison: 0,
            vampire: false,
            doubleDamage: false
        };
        this.enemyEffects = {
            poison: 0,
            stun: 0,
            weaken: 0
        };
        
        // 统计
        this.totalDamageDealt = 0;
        this.totalDamageTaken = 0;
        
        this.load();
        this.init();
    }
    
    // 初始化
    init() {
        this.updateDisplay();
    }
    
    // 保存游戏
    save() {
        const saveData = {
            playerGold: this.playerGold,
            currentLevel: this.currentLevel,
            unlockedLevel: this.unlockedLevel,
            ownedCards: this.ownedCards,
            deck: this.deck
        };
        localStorage.setItem('mocha_save', JSON.stringify(saveData));
    }
    
    // 加载游戏
    load() {
        const saveData = localStorage.getItem('mocha_save');
        if (saveData) {
            const data = JSON.parse(saveData);
            this.playerGold = data.playerGold || 100;
            this.currentLevel = data.currentLevel || 1;
            this.unlockedLevel = data.unlockedLevel || 1;
            this.ownedCards = data.ownedCards || [...STARTER_DECK];
            this.deck = data.deck || [...STARTER_DECK];
        }
    }
    
    // 更新显示
    updateDisplay() {
        document.getElementById('gold-display').textContent = this.playerGold;
        document.getElementById('level-display').textContent = this.currentLevel;
    }
    
    // 显示主菜单
    showMainMenu() {
        this.hideAllScreens();
        document.getElementById('main-menu').classList.add('active');
        this.updateDisplay();
    }
    
    // 隐藏所有屏幕
    hideAllScreens() {
        document.querySelectorAll('.screen').forEach(s => s.classList.remove('active'));
    }
    
    // 开始游戏
    startGame() {
        this.showLevelSelect();
    }
    
    // 显示关卡选择
    showLevelSelect() {
        this.hideAllScreens();
        document.getElementById('level-select').classList.add('active');
        this.renderLevelGrid();
    }
    
    // 渲染关卡网格
    renderLevelGrid() {
        const grid = document.getElementById('level-grid');
        grid.innerHTML = '';
        
        LEVELS.forEach(level => {
            const node = document.createElement('div');
            node.className = 'level-node';
            
            if (level.id > this.unlockedLevel) {
                node.classList.add('locked');
            } else if (level.id < this.unlockedLevel) {
                node.classList.add('completed');
            }
            
            const enemy = ENEMIES.find(e => e.id === level.enemy);
            node.innerHTML = `
                <div class="level-number">${enemy ? enemy.icon : '❓'}</div>
                <div class="level-name">${level.name}</div>
                <div>第${level.id}关</div>
                ${level.isBoss ? '<div style="color: #f39c12;">BOSS</div>' : ''}
            `;
            
            if (level.id <= this.unlockedLevel) {
                node.onclick = () => this.startBattle(level.id);
            }
            
            grid.appendChild(node);
        });
    }
    
    // 开始战斗
    startBattle(levelId) {
        const level = getLevelById(levelId);
        if (!level) return;
        
        this.currentLevel = levelId;
        this.enemy = getEnemyForLevel(levelId);
        this.playerHp = this.playerMaxHp;
        this.playerEnergy = this.playerMaxEnergy;
        this.playerArmor = 0;
        this.hand = [];
        this.discardPile = [];
        this.drawPile = [...this.deck];
        this.shuffleDeck();
        this.turnCount = 1;
        this.inBattle = true;
        this.isPlayerTurn = true;
        this.totalDamageDealt = 0;
        this.totalDamageTaken = 0;
        
        // 重置效果
        this.playerEffects = { poison: 0, vampire: false, doubleDamage: false };
        this.enemyEffects = { poison: 0, stun: 0, weaken: 0 };
        
        this.hideAllScreens();
        document.getElementById('battle-screen').classList.add('active');
        
        document.getElementById('current-level').textContent = levelId;
        document.getElementById('enemy-name').textContent = this.enemy.name;
        
        // 清空战斗日志
        document.getElementById('battle-log').innerHTML = '<p>战斗开始！</p>';
        
        // 抽初始手牌
        this.drawCards(5);
        this.updateBattleUI();
        
        this.addLog(`${this.enemy.name}出现了！`);
    }
    
    // 洗牌
    shuffleDeck() {
        for (let i = this.drawPile.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [this.drawPile[i], this.drawPile[j]] = [this.drawPile[j], this.drawPile[i]];
        }
    }
    
    // 抽牌
    drawCards(count) {
        for (let i = 0; i < count; i++) {
            if (this.drawPile.length === 0) {
                // 弃牌堆重新洗入抽牌堆
                if (this.discardPile.length === 0) return;
                this.drawPile = [...this.discardPile];
                this.discardPile = [];
                this.shuffleDeck();
                this.addLog('弃牌堆洗回抽牌堆');
            }
            
            const cardId = this.drawPile.pop();
            this.hand.push(cardId);
        }
        this.renderHand();
    }
    
    // 渲染手牌
    renderHand() {
        const handEl = document.getElementById('hand');
        handEl.innerHTML = '';
        
        this.hand.forEach((cardId, index) => {
            const card = getCardById(cardId);
            if (!card) return;
            
            const cardEl = document.createElement('div');
            cardEl.className = `card ${card.type} ${card.rarity}`;
            cardEl.innerHTML = `
                <div class="card-cost">${card.cost}</div>
                <div class="card-icon">${card.icon}</div>
                <div class="card-name">${card.name}</div>
                <div class="card-desc">${card.desc}</div>
                <div class="card-type">${this.getCardTypeName(card.type)}</div>
            `;
            
            // 检查是否可以使用
            if (this.isPlayerTurn && this.playerEnergy >= card.cost) {
                cardEl.onclick = () => this.playCard(index);
            } else {
                cardEl.style.opacity = '0.6';
                cardEl.style.cursor = 'not-allowed';
            }
            
            handEl.appendChild(cardEl);
        });
    }
    
    // 获取卡牌类型名称
    getCardTypeName(type) {
        const names = {
            attack: '攻击',
            defense: '防御',
            skill: '技能'
        };
        return names[type] || type;
    }
    
    // 使用卡牌
    playCard(index) {
        if (!this.isPlayerTurn || this.inBattle === false) return;
        
        const cardId = this.hand[index];
        const card = getCardById(cardId);
        if (!card || this.playerEnergy < card.cost) return;
        
        this.playerEnergy -= card.cost;
        this.hand.splice(index, 1);
        this.discardPile.push(cardId);
        
        // 执行卡牌效果
        this.executeCard(card);
        
        this.updateBattleUI();
        this.renderHand();
    }
    
    // 执行卡牌效果
    executeCard(card) {
        let damage = 0;
        
        // 攻击效果
        if (card.damage) {
            damage = card.damage;
            
            // 双倍伤害
            if (this.playerEffects.doubleDamage) {
                damage *= 2;
                this.playerEffects.doubleDamage = false;
            }
            
            // 无视护甲
            if (card.pierce) {
                this.enemy.hp -= damage;
            } else {
                const actualDamage = Math.max(0, damage - this.enemy.defense);
                this.enemy.hp -= actualDamage;
            }
            
            this.totalDamageDealt += damage;
            this.addLog(`你对${this.enemy.name}造成了${damage}点伤害！`, 'damage');
            
            // 吸血效果
            if (this.playerEffects.vampire) {
                this.playerHp = Math.min(this.playerMaxHp, this.playerHp + Math.floor(damage * 0.5));
                this.addLog(`吸血恢复了${Math.floor(damage * 0.5)}点生命！`, 'heal');
            }
        }
        
        // 防御效果
        if (card.block) {
            this.playerArmor += card.block;
            this.addLog(`获得${card.block}点护甲！`);
        }
        
        // 治疗效果
        if (card.heal) {
            const healed = Math.min(card.heal, this.playerMaxHp - this.playerHp);
            this.playerHp += healed;
            this.addLog(`恢复了${healed}点生命！`, 'heal');
        }
        
        // 抽牌
        if (card.draw) {
            this.drawCards(card.draw);
            this.addLog(`抽取了${card.draw}张牌！`);
        }
        
        // 获得能量
        if (card.gainEnergy) {
            this.playerEnergy = Math.min(this.playerMaxEnergy, this.playerEnergy + card.gainEnergy);
            this.addLog(`获得${card.gainEnergy}点能量！`);
        }
        
        // 眩晕效果
        if (card.effect === 'stun') {
            this.enemyEffects.stun = 1;
            this.addLog(`${this.enemy.name}被眩晕了！`, 'special');
        }
        
        // 中毒效果
        if (card.poison) {
            this.enemyEffects.poison += card.poison;
            this.addLog(`${this.enemy.name}中毒了！`, 'special');
        }
        
        // 虚弱效果
        if (card.weaken) {
            this.enemyEffects.weaken += card.weaken;
            this.addLog(`${this.enemy.name}被虚弱了！`, 'special');
        }
        
        // 双倍伤害标记
        if (card.doubleNext) {
            this.playerEffects.doubleDamage = true;
            this.addLog('下一次攻击伤害翻倍！');
        }
        
        // 吸血模式
        if (card.vampire) {
            this.playerEffects.vampire = true;
            this.addLog('吸血模式激活！');
        }
        
        // 检查敌人是否死亡
        if (this.enemy.hp <= 0) {
            this.enemy.hp = 0;
            this.victory();
        }
    }
    
    // 结束回合
    endTurn() {
        if (!this.isPlayerTurn || !this.inBattle) return;
        
        this.isPlayerTurn = false;
        
        // 弃掉所有手牌
        this.discardPile.push(...this.hand);
        this.hand = [];
        
        this.addLog('--- 敌人回合 ---');
        
        setTimeout(() => {
            this.enemyTurn();
        }, 500);
    }
    
    // 敌人回合
    enemyTurn() {
        // 中毒伤害
        if (this.enemyEffects.poison > 0) {
            this.enemy.hp -= this.enemyEffects.poison;
            this.addLog(`${this.enemy.name}受到${this.enemyEffects.poison}点中毒伤害！`, 'damage');
            this.enemyEffects.poison = Math.max(0, this.enemyEffects.poison - 1);
        }
        
        // 检查死亡
        if (this.enemy.hp <= 0) {
            this.enemy.hp = 0;
            this.victory();
            return;
        }
        
        // 眩晕检查
        if (this.enemyEffects.stun > 0) {
            this.enemyEffects.stun--;
            this.addLog(`${this.enemy.name}处于眩晕状态，无法行动！`, 'special');
            this.startPlayerTurn();
            return;
        }
        
        // 敌人行动
        const action = getEnemyAction(this.enemy);
        this.executeEnemyAction(action);
        
        // 检查玩家死亡
        if (this.playerHp <= 0) {
            this.defeat();
            return;
        }
        
        // 虚弱效果递减
        if (this.enemyEffects.weaken > 0) {
            this.enemyEffects.weaken--;
        }
        
        this.startPlayerTurn();
    }
    
    // 执行敌人行动
    executeEnemyAction(action) {
        const enemy = this.enemy;
        
        switch (action) {
            case 'attack':
                let damage = enemy.attack;
                if (this.enemyEffects.weaken > 0) {
                    damage -= this.enemyEffects.weaken;
                }
                damage = Math.max(0, damage - this.playerArmor);
                this.playerHp -= damage;
                this.playerArmor = Math.max(0, this.playerArmor - enemy.attack);
                this.totalDamageTaken += damage;
                this.addLog(`${enemy.name}对你造成了${damage}点伤害！`, 'damage');
                break;
                
            case 'defend':
                enemy.defense += 5;
                this.addLog(`${enemy.name}提高了防御！`);
                break;
                
            case 'charge':
                enemy.chargeTurn = 2;
                this.addLog(`${enemy.name}正在蓄力...`, 'special');
                break;
                
            case 'fire':
                let fireDmg = Math.floor(enemy.attack * 1.5);
                if (this.enemyEffects.weaken > 0) {
                    fireDmg -= this.enemyEffects.weaken;
                }
                fireDmg = Math.max(0, fireDmg - this.playerArmor);
                this.playerHp -= fireDmg;
                this.playerArmor = 0;
                this.totalDamageTaken += fireDmg;
                this.addLog(`${enemy.name}使用火焰吐息造成${fireDmg}点伤害！`, 'damage');
                break;
                
            case 'special':
                if (enemy.special === 'vampire') {
                    const vampDmg = Math.max(0, enemy.attack - this.playerArmor);
                    this.playerHp -= vampDmg;
                    enemy.hp = Math.min(enemy.maxHp, enemy.hp + Math.floor(vampDmg * 0.5));
                    this.addLog(`${enemy.name}吸取了${vampDmg}点生命！`, 'special');
                } else if (enemy.special === 'curse') {
                    this.playerMaxHp -= 5;
                    this.playerHp = Math.min(this.playerHp, this.playerMaxHp);
                    this.addLog(`${enemy.name}诅咒了你，最大生命-5！`, 'special');
                } else if (enemy.special === 'devastate') {
                    const devDmg = Math.floor(enemy.attack * 2);
                    this.playerHp -= Math.max(0, devDmg - this.playerArmor);
                    this.playerArmor = 0;
                    this.addLog(`${enemy.name}释放毁灭打击！`, 'damage');
                }
                break;
        }
        
        this.updateBattleUI();
    }
    
    // 开始玩家回合
    startPlayerTurn() {
        this.turnCount++;
        this.isPlayerTurn = true;
        this.playerEnergy = this.playerMaxEnergy;
        this.playerArmor = 0;
        this.playerEffects.vampire = false;
        
        document.getElementById('turn-count').textContent = this.turnCount;
        
        this.addLog('--- 你的回合 ---');
        this.drawCards(5);
        this.updateBattleUI();
        this.renderHand();
    }
    
    // 更新战斗UI
    updateBattleUI() {
        // 敌人血量
        const enemyHpPercent = (this.enemy.hp / this.enemy.maxHp) * 100;
        document.getElementById('enemy-health-bar').style.width = `${enemyHpPercent}%`;
        document.getElementById('enemy-hp').textContent = `${this.enemy.hp}/${this.enemy.maxHp}`;
        
        // 玩家血量
        const playerHpPercent = (this.playerHp / this.playerMaxHp) * 100;
        document.getElementById('player-health-bar').style.width = `${playerHpPercent}%`;
        document.getElementById('player-hp').textContent = `${this.playerHp}/${this.playerMaxHp}`;
        
        // 能量
        const energyPercent = (this.playerEnergy / this.playerMaxEnergy) * 100;
        document.getElementById('player-energy-bar').style.width = `${energyPercent}%`;
        document.getElementById('player-energy').textContent = `${this.playerEnergy}/${this.playerMaxEnergy}`;
    }
    
    // 添加日志
    addLog(text, type = '') {
        const log = document.getElementById('battle-log');
        const p = document.createElement('p');
        p.textContent = text;
        if (type) p.className = type;
        log.appendChild(p);
        log.scrollTop = log.scrollHeight;
    }
    
    // 撤退
    flee() {
        if (confirm('确定要撤退吗？你将失去本次战斗的奖励。')) {
            this.inBattle = false;
            this.playerMaxHp = 100; // 重置诅咒效果
            this.showMainMenu();
        }
    }
    
    // 胜利
    victory() {
        this.inBattle = false;
        const level = getLevelById(this.currentLevel);
        
        this.hideAllScreens();
        document.getElementById('result-screen').classList.add('active');
        
        document.getElementById('result-title').textContent = '🎉 胜利！';
        document.getElementById('result-title').className = 'victory';
        
        // 计算奖励
        const goldReward = level.reward.gold;
        const cardRewards = level.reward.cards;
        
        this.playerGold += goldReward;
        
        // 添加新卡牌
        const newCards = [];
        cardRewards.forEach(cardId => {
            if (!this.ownedCards.includes(cardId)) {
                this.ownedCards.push(cardId);
                this.deck.push(cardId);
                newCards.push(cardId);
            }
        });
        
        // 解锁下一关
        if (this.currentLevel >= this.unlockedLevel) {
            this.unlockedLevel = this.currentLevel + 1;
        }
        
        // 显示奖励
        document.getElementById('result-rewards').innerHTML = `
            <p>💰 获得 ${goldReward} 金币</p>
            ${newCards.length > 0 ? `<p>🃏 获得新卡牌！</p>` : ''}
        `;
        
        document.getElementById('result-stats').innerHTML = `
            <p>造成伤害: ${this.totalDamageDealt}</p>
            <p>受到伤害: ${this.totalDamageTaken}</p>
        `;
        
        // 显示新卡牌
        if (newCards.length > 0) {
            const cardHtml = newCards.map(id => {
                const card = getCardById(id);
                return `<div class="card ${card.rarity}" style="display:inline-block;width:100px;height:140px;margin:5px;">
                    <div class="card-icon">${card.icon}</div>
                    <div class="card-name">${card.name}</div>
                </div>`;
            }).join('');
            document.getElementById('new-card-unlock').innerHTML = `<h3>新卡牌</h3>${cardHtml}`;
        } else {
            document.getElementById('new-card-unlock').innerHTML = '';
        }
        
        this.save();
        this.playerMaxHp = 100; // 重置诅咒效果
    }
    
    // 失败
    defeat() {
        this.inBattle = false;
        this.playerMaxHp = 100;
        
        this.hideAllScreens();
        document.getElementById('result-screen').classList.add('active');
        
        document.getElementById('result-title').textContent = '💀 失败';
        document.getElementById('result-title').className = 'defeat';
        
        document.getElementById('result-rewards').innerHTML = '<p>挑战失败，下次再接再厉！</p>';
        document.getElementById('result-stats').innerHTML = `
            <p>造成伤害: ${this.totalDamageDealt}</p>
            <p>受到伤害: ${this.totalDamageTaken}</p>
        `;
        document.getElementById('new-card-unlock').innerHTML = '';
    }
    
    // 继续游戏
    continueGame() {
        this.showLevelSelect();
    }
    
    // 显示卡组
    showDeck() {
        this.hideAllScreens();
        document.getElementById('deck-screen').classList.add('active');
        this.renderDeckScreen();
    }
    
    // 渲染卡组界面
    renderDeckScreen() {
        const grid = document.getElementById('deck-grid');
        grid.innerHTML = '';
        
        this.ownedCards.forEach(cardId => {
            const card = getCardById(cardId);
            if (!card) return;
            
            const inDeck = this.deck.includes(cardId);
            
            const cardEl = document.createElement('div');
            cardEl.className = `card ${card.type} ${card.rarity} ${inDeck ? 'in-deck' : ''}`;
            cardEl.innerHTML = `
                <div class="card-cost">${card.cost}</div>
                <div class="card-icon">${card.icon}</div>
                <div class="card-name">${card.name}</div>
                <div class="card-desc">${card.desc}</div>
                <div class="card-type">${this.getCardTypeName(card.type)}</div>
            `;
            
            cardEl.onclick = () => this.toggleDeckCard(cardId);
            grid.appendChild(cardEl);
        });
        
        document.getElementById('deck-count').textContent = this.deck.length;
    }
    
    // 切换卡组卡牌
    toggleDeckCard(cardId) {
        const index = this.deck.indexOf(cardId);
        if (index > -1) {
            this.deck.splice(index, 1);
        } else if (this.deck.length < 10) {
            this.deck.push(cardId);
        }
        this.save();
        this.renderDeckScreen();
    }
    
    // 显示图鉴
    showCollection() {
        this.hideAllScreens();
        document.getElementById('collection-screen').classList.add('active');
        this.renderCollection();
    }
    
    // 渲染图鉴
    renderCollection() {
        const grid = document.getElementById('collection-grid');
        grid.innerHTML = '';
        
        ALL_CARDS.forEach(card => {
            const owned = this.ownedCards.includes(card.id);
            
            const cardEl = document.createElement('div');
            cardEl.className = `card ${card.type} ${card.rarity} ${!owned ? 'owned' : ''}`;
            cardEl.innerHTML = `
                <div class="card-cost">${card.cost}</div>
                <div class="card-icon">${card.icon}</div>
                <div class="card-name">${card.name}</div>
                <div class="card-desc">${card.desc}</div>
                <div class="card-type">${this.getCardTypeName(card.type)}</div>
            `;
            
            grid.appendChild(cardEl);
        });
        
        document.getElementById('collection-count').textContent = this.ownedCards.length;
        document.getElementById('collection-total').textContent = ALL_CARDS.length;
    }
    
    // 显示商店
    showShop() {
        this.hideAllScreens();
        document.getElementById('shop-screen').classList.add('active');
        this.renderShop();
    }
    
    // 渲染商店
    renderShop() {
        document.getElementById('shop-gold').textContent = this.playerGold;
        
        const items = document.getElementById('shop-items');
        items.innerHTML = '';
        
        CARD_PACKS.forEach(pack => {
            const item = document.createElement('div');
            item.className = 'shop-item';
            item.innerHTML = `
                <h3>${pack.name}</h3>
                <p>${pack.description}</p>
                <p class="shop-item-price">💰 ${pack.price}</p>
                <button class="btn btn-action" onclick="game.buyPack('${pack.id}')">购买</button>
            `;
            items.appendChild(item);
        });
    }
    
    // 购买卡包
    buyPack(packId) {
        const pack = CARD_PACKS.find(p => p.id === packId);
        if (!pack) return;
        
        if (this.playerGold < pack.price) {
            alert('金币不足！');
            return;
        }
        
        this.playerGold -= pack.price;
        
        const cards = openPack(packId);
        const newCards = [];
        
        cards.forEach(card => {
            if (!this.ownedCards.includes(card.id)) {
                this.ownedCards.push(card.id);
                this.deck.push(card.id);
                newCards.push(card);
            }
        });
        
        this.save();
        this.renderShop();
        
        // 显示开包结果
        let message = '获得卡牌:\n';
        cards.forEach(card => {
            const rarity = { common: '普通', rare: '稀有', epic: '史诗', legendary: '传说' };
            message += `${rarity[card.rarity]} - ${card.name} ${card.icon}\n`;
        });
        
        alert(message);
    }
}

// 创建游戏实例
const game = new MochaGame();
