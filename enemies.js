// 敌人定义
const ENEMIES = [
    // 第1-3关: 简单敌人
    {
        id: 'goblin',
        name: '哥布林',
        icon: '👺',
        hp: 40,
        maxHp: 40,
        attack: 6,
        defense: 0,
        level: 1,
        gold: 15,
        pattern: ['attack', 'attack', 'attack'], // 攻击模式
        patternIndex: 0
    },
    {
        id: 'skeleton',
        name: '骷髅兵',
        icon: '💀',
        hp: 35,
        maxHp: 35,
        attack: 8,
        defense: 3,
        level: 2,
        gold: 20,
        pattern: ['attack', 'defend', 'attack'],
        patternIndex: 0
    },
    {
        id: 'slime',
        name: '史莱姆',
        icon: '🟢',
        hp: 50,
        maxHp: 50,
        attack: 5,
        defense: 0,
        level: 3,
        gold: 18,
        pattern: ['attack', 'attack', 'special'], // special = 分裂
        patternIndex: 0,
        special: 'split'
    },
    
    // 第4-6关: 中等敌人
    {
        id: 'orc',
        name: '兽人战士',
        icon: '👹',
        hp: 70,
        maxHp: 70,
        attack: 12,
        defense: 5,
        level: 4,
        gold: 35,
        pattern: ['attack', 'attack', 'charge'], // charge = 蓄力后重击
        patternIndex: 0,
        chargeTurn: 0
    },
    {
        id: 'dark_mage',
        name: '黑暗法师',
        icon: '🧙‍♂️',
        hp: 55,
        maxHp: 55,
        attack: 15,
        defense: 2,
        level: 5,
        gold: 45,
        pattern: ['attack', 'special', 'attack'], // special = 吸血
        patternIndex: 0,
        special: 'vampire'
    },
    {
        id: 'golem',
        name: '石像鬼',
        icon: '🗿',
        hp: 100,
        maxHp: 100,
        attack: 8,
        defense: 10,
        level: 6,
        gold: 40,
        pattern: ['defend', 'defend', 'attack'],
        patternIndex: 0
    },
    
    // 第7-9关: 强敌
    {
        id: 'dragon_whelp',
        name: '幼龙',
        icon: '🐲',
        hp: 90,
        maxHp: 90,
        attack: 18,
        defense: 8,
        level: 7,
        gold: 60,
        pattern: ['attack', 'attack', 'fire'], // fire = 火焰吐息
        patternIndex: 0,
        special: 'firebreath'
    },
    {
        id: 'demon',
        name: '恶魔',
        icon: '😈',
        hp: 85,
        maxHp: 85,
        attack: 20,
        defense: 5,
        level: 8,
        gold: 70,
        pattern: ['attack', 'special', 'attack'],
        patternIndex: 0,
        special: 'curse'
    },
    {
        id: 'cyclops',
        name: '独眼巨人',
        icon: '👁️',
        hp: 120,
        maxHp: 120,
        attack: 25,
        defense: 12,
        level: 9,
        gold: 80,
        pattern: ['charge', 'attack', 'attack'],
        patternIndex: 0,
        chargeTurn: 0
    },
    
    // 第10关: Boss
    {
        id: 'dragon_lord',
        name: '龙领主',
        icon: '🐉',
        hp: 200,
        maxHp: 200,
        attack: 25,
        defense: 15,
        level: 10,
        gold: 200,
        pattern: ['attack', 'fire', 'special', 'attack'],
        patternIndex: 0,
        special: 'devastate', // 毁灭打击
        isBoss: true
    }
];

// 关卡定义
const LEVELS = [
    { id: 1, name: '哥布林营地', enemy: 'goblin', reward: { gold: 30, cards: ['sword_strike'] } },
    { id: 2, name: '亡者墓穴', enemy: 'skeleton', reward: { gold: 40, cards: ['shield'] } },
    { id: 3, name: '沼泽深处', enemy: 'slime', reward: { gold: 50, cards: ['fireball'] } },
    { id: 4, name: '兽人要塞', enemy: 'orc', reward: { gold: 70, cards: ['lightning'] } },
    { id: 5, name: '暗影塔', enemy: 'dark_mage', reward: { gold: 90, cards: ['heal'] } },
    { id: 6, name: '远古遗迹', enemy: 'golem', reward: { gold: 80, cards: ['iron_wall'] } },
    { id: 7, name: '龙巢边缘', enemy: 'dragon_whelp', reward: { gold: 120, cards: ['meteor'] } },
    { id: 8, name: '地狱裂隙', enemy: 'demon', reward: { gold: 140, cards: ['vampire'] } },
    { id: 9, name: '巨人之巅', enemy: 'cyclops', reward: { gold: 160, cards: ['fortress'] } },
    { id: 10, name: '龙王巢穴', enemy: 'dragon_lord', reward: { gold: 300, cards: ['dragon_breath', 'phoenix_heart'] }, isBoss: true }
];

// 获取关卡敌人
function getEnemyForLevel(levelId) {
    const level = LEVELS.find(l => l.id === levelId);
    if (!level) return null;
    
    const enemyTemplate = ENEMIES.find(e => e.id === level.enemy);
    if (!enemyTemplate) return null;
    
    // 深拷贝敌人
    return JSON.parse(JSON.stringify(enemyTemplate));
}

// 获取关卡信息
function getLevelById(levelId) {
    return LEVELS.find(l => l.id === levelId);
}

// 敌人AI行为
function getEnemyAction(enemy) {
    const action = enemy.pattern[enemy.patternIndex];
    enemy.patternIndex = (enemy.patternIndex + 1) % enemy.pattern.length;
    
    return action;
}

// 计算敌人伤害
function calculateEnemyDamage(enemy, playerArmor = 0) {
    let damage = enemy.attack;
    
    // 蓄力攻击
    if (enemy.chargeTurn && enemy.chargeTurn > 0) {
        damage *= 2;
        enemy.chargeTurn = 0;
    }
    
    // 扣除护甲
    damage = Math.max(0, damage - playerArmor);
    
    return damage;
}
