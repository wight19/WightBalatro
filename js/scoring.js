/* ========================================
   BALATRO - Scoring System
   Poker Hand Evaluation & Score Calculation
======================================== */

// Poker Hand Rankings and Base Scores
const POKER_HANDS = {
    ROYAL_FLUSH: {
        name: 'Royal Flush',
        nameKr: '로열 플러쉬',
        chips: 100,
        mult: 8,
        level: 1
    },
    STRAIGHT_FLUSH: {
        name: 'Straight Flush',
        nameKr: '스트레이트 플러쉬',
        chips: 100,
        mult: 8,
        level: 1
    },
    FOUR_OF_A_KIND: {
        name: 'Four of a Kind',
        nameKr: '포카드',
        chips: 60,
        mult: 7,
        level: 1
    },
    FULL_HOUSE: {
        name: 'Full House',
        nameKr: '풀하우스',
        chips: 40,
        mult: 4,
        level: 1
    },
    FLUSH: {
        name: 'Flush',
        nameKr: '플러쉬',
        chips: 35,
        mult: 4,
        level: 1
    },
    STRAIGHT: {
        name: 'Straight',
        nameKr: '스트레이트',
        chips: 30,
        mult: 4,
        level: 1
    },
    THREE_OF_A_KIND: {
        name: 'Three of a Kind',
        nameKr: '트리플',
        chips: 30,
        mult: 3,
        level: 1
    },
    TWO_PAIR: {
        name: 'Two Pair',
        nameKr: '투페어',
        chips: 20,
        mult: 2,
        level: 1
    },
    PAIR: {
        name: 'Pair',
        nameKr: '원페어',
        chips: 10,
        mult: 2,
        level: 1
    },
    HIGH_CARD: {
        name: 'High Card',
        nameKr: '하이카드',
        chips: 5,
        mult: 1,
        level: 1
    }
};

// Card rank values
const RANK_VALUES = {
    'A': 14, 'K': 13, 'Q': 12, 'J': 11,
    '10': 10, '9': 9, '8': 8, '7': 7,
    '6': 6, '5': 5, '4': 4, '3': 3, '2': 2
};

// Card chip values (for scoring)
const RANK_CHIPS = {
    'A': 11, 'K': 10, 'Q': 10, 'J': 10,
    '10': 10, '9': 9, '8': 8, '7': 7,
    '6': 6, '5': 5, '4': 4, '3': 3, '2': 2
};

class PokerHandEvaluator {
    constructor() {
        this.handLevels = {};
        // Initialize hand levels from POKER_HANDS
        Object.keys(POKER_HANDS).forEach(key => {
            this.handLevels[key] = 1;
        });
    }

    // Get hand level multipliers
    getLevelBonus(handType) {
        const level = this.handLevels[handType] || 1;
        return {
            chipBonus: (level - 1) * 10,
            multBonus: (level - 1) * 1
        };
    }

    // Evaluate a set of cards and return the best hand
    evaluate(cards) {
        if (!cards || cards.length === 0) return null;

        const sortedCards = [...cards].sort((a, b) =>
            RANK_VALUES[b.rank] - RANK_VALUES[a.rank]
        );

        // Check for each hand type from best to worst
        if (this.isRoyalFlush(sortedCards)) {
            return this.createResult('ROYAL_FLUSH', sortedCards);
        }
        if (this.isStraightFlush(sortedCards)) {
            return this.createResult('STRAIGHT_FLUSH', sortedCards);
        }
        if (this.isFourOfAKind(sortedCards)) {
            return this.createResult('FOUR_OF_A_KIND', this.getFourOfAKindCards(sortedCards));
        }
        if (this.isFullHouse(sortedCards)) {
            return this.createResult('FULL_HOUSE', sortedCards);
        }
        if (this.isFlush(sortedCards)) {
            return this.createResult('FLUSH', sortedCards);
        }
        if (this.isStraight(sortedCards)) {
            return this.createResult('STRAIGHT', sortedCards);
        }
        if (this.isThreeOfAKind(sortedCards)) {
            return this.createResult('THREE_OF_A_KIND', this.getThreeOfAKindCards(sortedCards));
        }
        if (this.isTwoPair(sortedCards)) {
            return this.createResult('TWO_PAIR', this.getTwoPairCards(sortedCards));
        }
        if (this.isPair(sortedCards)) {
            return this.createResult('PAIR', this.getPairCards(sortedCards));
        }

        // High card - only count the highest card
        return this.createResult('HIGH_CARD', [sortedCards[0]]);
    }

    createResult(handType, scoringCards) {
        const hand = POKER_HANDS[handType];
        const levelBonus = this.getLevelBonus(handType);

        // Calculate card chips
        let cardChips = 0;
        scoringCards.forEach(card => {
            cardChips += RANK_CHIPS[card.rank];
        });

        const baseChips = hand.chips + levelBonus.chipBonus + cardChips;
        const baseMult = hand.mult + levelBonus.multBonus;

        return {
            handType,
            name: hand.name,
            nameKr: hand.nameKr,
            chips: baseChips,
            mult: baseMult,
            score: baseChips * baseMult,
            scoringCards,
            level: this.handLevels[handType]
        };
    }

    // Hand checking methods
    isRoyalFlush(cards) {
        if (cards.length < 5) return false;
        if (!this.isFlush(cards)) return false;
        const ranks = cards.map(c => RANK_VALUES[c.rank]).sort((a, b) => b - a);
        return ranks[0] === 14 && ranks[1] === 13 && ranks[2] === 12 &&
            ranks[3] === 11 && ranks[4] === 10;
    }

    isStraightFlush(cards) {
        return cards.length >= 5 && this.isFlush(cards) && this.isStraight(cards);
    }

    isFourOfAKind(cards) {
        const counts = this.getRankCounts(cards);
        return Object.values(counts).some(count => count >= 4);
    }

    getFourOfAKindCards(cards) {
        const counts = this.getRankCounts(cards);
        const quadRank = Object.keys(counts).find(rank => counts[rank] >= 4);
        return cards.filter(c => c.rank === quadRank);
    }

    isFullHouse(cards) {
        const counts = this.getRankCounts(cards);
        const values = Object.values(counts);
        return values.includes(3) && values.includes(2);
    }

    isFlush(cards) {
        if (cards.length < 5) return false;
        const suit = cards[0].suit;
        return cards.every(c => c.suit === suit);
    }

    isStraight(cards) {
        if (cards.length < 5) return false;
        const values = [...new Set(cards.map(c => RANK_VALUES[c.rank]))].sort((a, b) => b - a);
        if (values.length < 5) return false;

        // Check for regular straight
        for (let i = 0; i <= values.length - 5; i++) {
            if (values[i] - values[i + 4] === 4) return true;
        }

        // Check for wheel (A-2-3-4-5)
        if (values.includes(14) && values.includes(5) && values.includes(4) &&
            values.includes(3) && values.includes(2)) {
            return true;
        }

        return false;
    }

    isThreeOfAKind(cards) {
        const counts = this.getRankCounts(cards);
        return Object.values(counts).some(count => count >= 3);
    }

    getThreeOfAKindCards(cards) {
        const counts = this.getRankCounts(cards);
        const tripRank = Object.keys(counts).find(rank => counts[rank] >= 3);
        return cards.filter(c => c.rank === tripRank);
    }

    isTwoPair(cards) {
        const counts = this.getRankCounts(cards);
        const pairs = Object.values(counts).filter(count => count >= 2);
        return pairs.length >= 2;
    }

    getTwoPairCards(cards) {
        const counts = this.getRankCounts(cards);
        const pairRanks = Object.keys(counts)
            .filter(rank => counts[rank] >= 2)
            .sort((a, b) => RANK_VALUES[b] - RANK_VALUES[a])
            .slice(0, 2);
        return cards.filter(c => pairRanks.includes(c.rank));
    }

    isPair(cards) {
        const counts = this.getRankCounts(cards);
        return Object.values(counts).some(count => count >= 2);
    }

    getPairCards(cards) {
        const counts = this.getRankCounts(cards);
        const pairRank = Object.keys(counts)
            .filter(rank => counts[rank] >= 2)
            .sort((a, b) => RANK_VALUES[b] - RANK_VALUES[a])[0];
        return cards.filter(c => c.rank === pairRank);
    }

    getRankCounts(cards) {
        const counts = {};
        cards.forEach(card => {
            counts[card.rank] = (counts[card.rank] || 0) + 1;
        });
        return counts;
    }

    // Level up a hand type
    levelUp(handType) {
        if (this.handLevels[handType]) {
            this.handLevels[handType]++;
        }
    }
}

// Export for use in game.js
window.PokerHandEvaluator = PokerHandEvaluator;
window.POKER_HANDS = POKER_HANDS;
window.RANK_VALUES = RANK_VALUES;
window.RANK_CHIPS = RANK_CHIPS;
