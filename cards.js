// 所有卡牌定义
const ALL_CARDS = [
    // 普通攻击卡
    {
        id: 'sword_strike',
        name: '剑击',
        type: 'attack',
        cost: 1,
        damage: 8,
        icon: '⚔️',
        desc: '造成8点伤害',
        rarity: 'common'
    },
    {
        id: 'fireball',
        name: '火球术',
        type: 'attack',
        cost: 2,
        damage: 15,
        icon: '🔥',
        desc: '造成15点伤害',
        rarity: 'common'
    },
    {
        id: 'lightning',
        name: '闪电链',
        type: 'attack',
        cost: 3,
        damage: 25,
        icon: '⚡',
        desc: '造成25点伤害',
        rarity: 'rare'
    },
    {
        id: 'thunder_strike',
        name: '雷霆一击',
        type: 'attack',
        cost: 2,
        damage: 12,
        effect: 'stun',
        icon: '🌩️',
        desc: '造成12点伤害,敌人下回合无法行动',
        rarity: 'rare'
    },
    {
        id: 'meteor',
        name: '陨石坠落',
        type: 'attack',
        cost: 4,
        damage: 40,
        icon: '☄️',
        desc: '造成40点伤害',
        rarity: 'epic'
    },
    {
        id: 'void_blade',
        name: '虚空之刃',
        type: 'attack',
        cost: 3,
        damage: 20,
        pierce: true,
        icon: '🗡️',
        desc: '造成20点伤害,无视护甲',
        rarity: 'epic'
    },
    {
        id: 'dragon_breath',
        name: '龙息',
        type: 'attack',
        cost: 5,
        damage: 60,
        icon: '🐉',
        desc: '造成60点伤害',
        rarity: 'legendary'
    },

    // 防御卡
    {
        id: 'shield',
        name: '护盾',
        type: 'defense',
        cost: 1,
        block: 6,
        icon: '🛡️',
        desc: '获得6点护甲',
        rarity: 'common'
    },
    {
        id: 'iron_wall',
        name: '铁壁',
        type: 'defense',
        cost: 2,
        block: 15,
        icon: '🏰',
        desc: '获得15点护甲',
        rarity: 'common'
    },
    {
        id: 'heal',
        name: '治愈',
        type: 'defense',
        cost: 1,
        heal: 10,
        icon: '💚',
        desc: '恢复10点生命',
        rarity: 'common'
    },
    {
        id: 'regeneration',
        name: '再生',
        type: 'defense',
        cost: 2,
        heal: 20,
        icon: '💖',
        desc: '恢复20点生命',
        rarity: 'rare'
    },
    {
        id: 'mirror_shield',
        name: '镜之盾',
        type: 'defense',
        cost: 2,
        block: 10,
        reflect: true,
        icon: '🪞',
        desc: '获得10护甲,反弹50%受到的伤害',
        rarity: 'rare'
    },
    {
        id: 'fortress',
        name: '堡垒',
        type: 'defense',
        cost: 3,
        block: 25,
        icon: '🏯',
        desc: '获得25点护甲',
        rarity: 'epic'
    },
    {
        id: 'phoenix_heart',
        name: '凤凰之心',
        type: 'defense',
        cost: 4,
        heal: 40,
        icon: '❤️‍🔥',
        desc: '恢复40点生命',
        rarity: 'legendary'
    },

    // 技能卡
    {
        id: 'draw',
        name: '快速施法',
        type: 'skill',
        cost: 0,
        draw: 2,
        icon: '📚',
        desc: '抽2张牌',
        rarity: 'common'
    },
    {
        id: 'energy_boost',
        name: '能量灌注',
        type: 'skill',
        cost: 0,
        gainEnergy: 2,
        icon: '💎',
        desc: '获得2点能量',
        rarity: 'common'
    },
    {
        id: 'double_strike',
        name: '双重打击',
        type: 'skill',
        cost: 1,
        doubleNext: true,
        icon: '✨',
        desc: '下一次攻击伤害翻倍',
        rarity: 'rare'
    },
    {
        id: 'poison',
        name: '剧毒',
        type: 'skill',
        cost: 1,
        poison: 5,
        icon: '☠️',
        desc: '敌人中毒,每回合损失5点生命,持续3回合',
        rarity: 'rare'
    },
    {
        id: 'weakness',
        name: '虚弱诅咒',
        type: 'skill',
        cost: 1,
        weaken: 3,
        icon: '👻',
        desc: '敌人攻击力-3,持续2回合',
        rarity: 'rare'
    },
    {
        id: 'vampire',
        name: '吸血',
        type: 'skill',
        cost: 2,
        vampire: true,
        icon: '🧛',
        desc: '本回合攻击伤害转化为生命',
        rarity: 'epic'
    },
    {
        id: 'time_warp',
        name: '时间扭曲',
        type: 'skill',
        cost: 3,
        extraTurn: true,
        icon: '⏳',
        desc: '获得额外一个回合',
        rarity: 'legendary'
    },
    {
        id: 'arcane_blast',
        name: '奥术爆发',
        type: 'skill',
        cost: 2,
        damage: 10,
        heal: 10,
        icon: '🌟',
        desc: '造成10点伤害并恢复10点生命',
        rarity: 'epic'
    }
];

// 初始卡组
const STARTER_DECK = [
    'sword_strike', 'sword_strike', 'sword_strike',
    'fireball', 'fireball',
    'shield', 'shield', 'shield',
    'heal', 'heal',
    'draw', 'energy_boost'
];

// 卡包定义
const CARD_PACKS = [
    {
        id: 'basic_pack',
        name: '基础卡包',
        price: 50,
        cards: 3,
        description: '3张随机卡牌',
        rarityRates: { common: 70, rare: 25, epic: 5, legendary: 0 }
    },
    {
        id: 'premium_pack',
        name: '高级卡包',
        price: 150,
        cards: 3,
        description: '3张卡牌,保底稀有',
        rarityRates: { common: 40, rare: 45, epic: 13, legendary: 2 }
    },
    {
        id: 'legendary_pack',
        name: '传说卡包',
        price: 500,
        cards: 3,
        description: '3张卡牌,保底史诗',
        rarityRates: { common: 20, rare: 50, epic: 25, legendary: 5 }
    }
];

// 获取卡牌信息
function getCardById(id) {
    return ALL_CARDS.find(card => card.id === id);
}

// 根据稀有度随机获取卡牌
function getRandomCardByRarity(rarity) {
    const cards = ALL_CARDS.filter(card => card.rarity === rarity);
    return cards[Math.floor(Math.random() * cards.length)];
}

// 随机获取卡牌(按稀有度概率)
function getRandomCard(rarityRates) {
    const rand = Math.random() * 100;
    let cumulative = 0;
    
    for (const [rarity, rate] of Object.entries(rarityRates)) {
        cumulative += rate;
        if (rand < cumulative) {
            return getRandomCardByRarity(rarity);
        }
    }
    
    return getRandomCardByRarity('common');
}

// 获取卡包奖励
function openPack(packId) {
    const pack = CARD_PACKS.find(p => p.id === packId);
    if (!pack) return [];
    
    const cards = [];
    for (let i = 0; i < pack.cards; i++) {
        cards.push(getRandomCard(pack.rarityRates));
    }
    
    return cards;
}
