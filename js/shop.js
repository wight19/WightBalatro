/* ========================================
   BALATRO - Shop System
   Jokers and Upgrades
======================================== */

// Joker Definitions
const JOKERS = {
    // Common Jokers
    JOKER: {
        id: 'JOKER',
        name: 'Joker',
        nameKr: '조커',
        icon: '🃏',
        rarity: 'common',
        cost: 2,
        description: '+4 Mult',
        descKr: '+4 배수',
        effect: (result) => {
            result.mult += 4;
            return result;
        }
    },
    GREEDY_JOKER: {
        id: 'GREEDY_JOKER',
        name: 'Greedy Joker',
        nameKr: '욕심쟁이 조커',
        icon: '💎',
        rarity: 'common',
        cost: 4,
        description: '+3 Mult for each Diamond',
        descKr: '다이아몬드마다 +3 배수',
        effect: (result, hand) => {
            const diamonds = hand.filter(c => c.suit === 'diamonds').length;
            result.mult += diamonds * 3;
            return result;
        }
    },
    LUSTY_JOKER: {
        id: 'LUSTY_JOKER',
        name: 'Lusty Joker',
        nameKr: '정열의 조커',
        icon: '❤️',
        rarity: 'common',
        cost: 4,
        description: '+3 Mult for each Heart',
        descKr: '하트마다 +3 배수',
        effect: (result, hand) => {
            const hearts = hand.filter(c => c.suit === 'hearts').length;
            result.mult += hearts * 3;
            return result;
        }
    },
    WRATHFUL_JOKER: {
        id: 'WRATHFUL_JOKER',
        name: 'Wrathful Joker',
        nameKr: '분노의 조커',
        icon: '♠️',
        rarity: 'common',
        cost: 4,
        description: '+3 Mult for each Spade',
        descKr: '스페이드마다 +3 배수',
        effect: (result, hand) => {
            const spades = hand.filter(c => c.suit === 'spades').length;
            result.mult += spades * 3;
            return result;
        }
    },
    GLUTTONOUS_JOKER: {
        id: 'GLUTTONOUS_JOKER',
        name: 'Gluttonous Joker',
        nameKr: '폭식의 조커',
        icon: '♣️',
        rarity: 'common',
        cost: 4,
        description: '+3 Mult for each Club',
        descKr: '클럽마다 +3 배수',
        effect: (result, hand) => {
            const clubs = hand.filter(c => c.suit === 'clubs').length;
            result.mult += clubs * 3;
            return result;
        }
    },

    // Uncommon Jokers
    JOLLY_JOKER: {
        id: 'JOLLY_JOKER',
        name: 'Jolly Joker',
        nameKr: '쾌활한 조커',
        icon: '😄',
        rarity: 'uncommon',
        cost: 5,
        description: '+8 Mult if hand contains a Pair',
        descKr: '페어가 있으면 +8 배수',
        effect: (result, hand, handType) => {
            if (['PAIR', 'TWO_PAIR', 'THREE_OF_A_KIND', 'FULL_HOUSE', 'FOUR_OF_A_KIND'].includes(handType)) {
                result.mult += 8;
            }
            return result;
        }
    },
    ZANY_JOKER: {
        id: 'ZANY_JOKER',
        name: 'Zany Joker',
        nameKr: '엉뚱한 조커',
        icon: '🤪',
        rarity: 'uncommon',
        cost: 5,
        description: '+12 Mult if hand contains Three of a Kind',
        descKr: '트리플이 있으면 +12 배수',
        effect: (result, hand, handType) => {
            if (['THREE_OF_A_KIND', 'FULL_HOUSE', 'FOUR_OF_A_KIND'].includes(handType)) {
                result.mult += 12;
            }
            return result;
        }
    },
    CRAZY_JOKER: {
        id: 'CRAZY_JOKER',
        name: 'Crazy Joker',
        nameKr: '미친 조커',
        icon: '🤯',
        rarity: 'uncommon',
        cost: 5,
        description: '+12 Mult if hand contains a Straight',
        descKr: '스트레이트가 있으면 +12 배수',
        effect: (result, hand, handType) => {
            if (['STRAIGHT', 'STRAIGHT_FLUSH', 'ROYAL_FLUSH'].includes(handType)) {
                result.mult += 12;
            }
            return result;
        }
    },
    DROLL_JOKER: {
        id: 'DROLL_JOKER',
        name: 'Droll Joker',
        nameKr: '익살스러운 조커',
        icon: '🎭',
        rarity: 'uncommon',
        cost: 5,
        description: '+10 Mult if hand contains a Flush',
        descKr: '플러쉬가 있으면 +10 배수',
        effect: (result, hand, handType) => {
            if (['FLUSH', 'STRAIGHT_FLUSH', 'ROYAL_FLUSH'].includes(handType)) {
                result.mult += 10;
            }
            return result;
        }
    },

    // Rare Jokers
    HALF_JOKER: {
        id: 'HALF_JOKER',
        name: 'Half Joker',
        nameKr: '반쪽 조커',
        icon: '½',
        rarity: 'rare',
        cost: 6,
        description: '+20 Mult if hand has 3 or fewer cards',
        descKr: '카드가 3장 이하면 +20 배수',
        effect: (result, hand) => {
            if (hand.length <= 3) {
                result.mult += 20;
            }
            return result;
        }
    },
    BANNER: {
        id: 'BANNER',
        name: 'Banner',
        nameKr: '깃발',
        icon: '🚩',
        rarity: 'rare',
        cost: 6,
        description: '+30 Chips for each discard remaining',
        descKr: '남은 버리기당 +30 칩',
        effect: (result, hand, handType, game) => {
            result.chips += game.discardsLeft * 30;
            return result;
        }
    },
    MYSTIC_SUMMIT: {
        id: 'MYSTIC_SUMMIT',
        name: 'Mystic Summit',
        nameKr: '신비의 정상',
        icon: '⛰️',
        rarity: 'rare',
        cost: 6,
        description: '+15 Mult if 0 discards remaining',
        descKr: '버리기가 0개면 +15 배수',
        effect: (result, hand, handType, game) => {
            if (game.discardsLeft === 0) {
                result.mult += 15;
            }
            return result;
        }
    },

    // Legendary Jokers
    BLUEPRINT: {
        id: 'BLUEPRINT',
        name: 'Blueprint',
        nameKr: '청사진',
        icon: '📘',
        rarity: 'legendary',
        cost: 10,
        description: 'Copies ability of Joker to the right',
        descKr: '오른쪽 조커의 능력 복사',
        effect: (result, hand, handType, game, jokerIndex) => {
            // Get the joker to the right
            if (game.jokers[jokerIndex + 1]) {
                const rightJoker = JOKERS[game.jokers[jokerIndex + 1]];
                if (rightJoker && rightJoker.effect) {
                    return rightJoker.effect(result, hand, handType, game, jokerIndex + 1);
                }
            }
            return result;
        }
    },
    FIBONACCI: {
        id: 'FIBONACCI',
        name: 'Fibonacci',
        nameKr: '피보나치',
        icon: '🐚',
        rarity: 'legendary',
        cost: 8,
        description: '+8 Mult for each Ace, 2, 3, 5, or 8 in hand',
        descKr: 'A, 2, 3, 5, 8마다 +8 배수',
        effect: (result, hand) => {
            const fibRanks = ['A', '2', '3', '5', '8'];
            const count = hand.filter(c => fibRanks.includes(c.rank)).length;
            result.mult += count * 8;
            return result;
        }
    }
};

// Shop class
class Shop {
    constructor(game) {
        this.game = game;
        this.items = [];
        this.rerollCost = 5;
    }

    // Generate random shop items
    generateItems(count = 2) {
        this.items = [];
        const available = this.getAvailableJokers();

        for (let i = 0; i < count && available.length > 0; i++) {
            const randomIndex = Math.floor(Math.random() * available.length);
            const jokerKey = available.splice(randomIndex, 1)[0];
            this.items.push({
                type: 'joker',
                data: JOKERS[jokerKey],
                sold: false
            });
        }

        return this.items;
    }

    getAvailableJokers() {
        const owned = this.game.jokers;
        return Object.keys(JOKERS).filter(key => !owned.includes(key));
    }

    // Buy an item
    buyItem(index) {
        const item = this.items[index];
        if (!item || item.sold) return false;

        if (this.game.money < item.data.cost) return false;
        if (this.game.jokers.length >= 5) return false;

        this.game.money -= item.data.cost;
        this.game.jokers.push(item.data.id);
        item.sold = true;

        return true;
    }

    // Reroll shop
    reroll() {
        if (this.game.money < this.rerollCost) return false;

        this.game.money -= this.rerollCost;
        this.generateItems(2);

        return true;
    }
}

// Apply all joker effects
function applyJokerEffects(baseResult, hand, game) {
    let result = { ...baseResult };

    game.jokers.forEach((jokerId, index) => {
        const joker = JOKERS[jokerId];
        if (joker && joker.effect) {
            result = joker.effect(result, hand, baseResult.handType, game, index);
        }
    });

    // Recalculate score
    result.score = result.chips * result.mult;

    return result;
}

// Export for use in game.js
window.JOKERS = JOKERS;
window.Shop = Shop;
window.applyJokerEffects = applyJokerEffects;
