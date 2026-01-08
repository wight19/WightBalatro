/* ========================================
   BALATRO - Main Game Logic
   Deck, Cards, and Game State Management
======================================== */

// Card class
class Card {
    constructor(suit, rank) {
        this.suit = suit;
        this.rank = rank;
        this.id = `${suit}-${rank}-${Math.random().toString(36).substr(2, 9)}`;
        this.selected = false;
    }

    getSuitSymbol() {
        const symbols = {
            hearts: '♥',
            diamonds: '♦',
            clubs: '♣',
            spades: '♠'
        };
        return symbols[this.suit];
    }
}

// Deck class
class Deck {
    constructor() {
        this.cards = [];
        this.reset();
    }

    reset() {
        this.cards = [];
        const suits = ['hearts', 'diamonds', 'clubs', 'spades'];
        const ranks = ['A', '2', '3', '4', '5', '6', '7', '8', '9', '10', 'J', 'Q', 'K'];

        for (const suit of suits) {
            for (const rank of ranks) {
                this.cards.push(new Card(suit, rank));
            }
        }

        this.shuffle();
    }

    shuffle() {
        for (let i = this.cards.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [this.cards[i], this.cards[j]] = [this.cards[j], this.cards[i]];
        }
    }

    draw(count) {
        return this.cards.splice(0, count);
    }

    remaining() {
        return this.cards.length;
    }
}

// Main Game class
class Game {
    constructor() {
        this.deck = new Deck();
        this.evaluator = new PokerHandEvaluator();
        this.shop = new Shop(this);

        // Game state
        this.ante = 1;
        this.blind = 1; // 1 = Small, 2 = Big, 3 = Boss
        this.round = 1;

        // Resources
        this.money = 4;
        this.handsLeft = 4;
        this.discardsLeft = 3;

        // Scores
        this.currentScore = 0;
        this.targetScore = 300;

        // Cards
        this.hand = [];
        this.jokers = [];

        // Max selections
        this.maxHandSize = 8;
        this.maxPlayCards = 5;
        this.maxJokers = 5;

        // Sort mode: 'none', 'rank', 'suit'
        this.sortMode = 'none';

        // DOM references
        this.initDOMRefs();
        this.initEventListeners();

        // Start game
        this.startRound();
    }

    initDOMRefs() {
        this.els = {
            ante: document.getElementById('ante'),
            blindName: document.getElementById('blind-name'),
            targetScore: document.getElementById('target-score'),
            currentScore: document.getElementById('current-score'),
            money: document.getElementById('money'),
            handsLeft: document.getElementById('hands-left'),
            discardsLeft: document.getElementById('discards-left'),
            handCards: document.getElementById('hand-cards'),
            selectedCards: document.getElementById('selected-cards'),
            jokerSlots: document.getElementById('joker-slots'),
            handResult: document.getElementById('hand-result'),
            btnPlay: document.getElementById('btn-play'),
            btnDiscard: document.getElementById('btn-discard'),
            shopOverlay: document.getElementById('shop-overlay'),
            shopItems: document.getElementById('shop-items'),
            btnNextRound: document.getElementById('btn-next-round'),
            gameoverOverlay: document.getElementById('gameover-overlay'),
            finalAnte: document.getElementById('final-ante'),
            finalScore: document.getElementById('final-score'),
            btnRestart: document.getElementById('btn-restart'),
            scorePopup: document.getElementById('score-popup'),
            btnSortRank: document.getElementById('btn-sort-rank'),
            btnSortSuit: document.getElementById('btn-sort-suit')
        };
    }

    initEventListeners() {
        this.els.btnPlay.addEventListener('click', () => this.playHand());
        this.els.btnDiscard.addEventListener('click', () => this.discardCards());
        this.els.btnNextRound.addEventListener('click', () => this.nextRound());
        this.els.btnRestart.addEventListener('click', () => this.restart());

        // Sort buttons
        this.els.btnSortRank.addEventListener('click', () => this.sortByRank());
        this.els.btnSortSuit.addEventListener('click', () => this.sortBySuit());
    }

    // Sort hand by rank (A, K, Q, J, 10...2)
    sortByRank() {
        if (this.sortMode === 'rank') {
            this.sortMode = 'none';
        } else {
            this.sortMode = 'rank';
        }

        if (this.sortMode === 'rank') {
            this.hand.sort((a, b) => RANK_VALUES[b.rank] - RANK_VALUES[a.rank]);
        }

        this.updateSortButtons();
        this.renderHand(false); // No animation when sorting
    }

    // Sort hand by suit (♠, ♥, ♦, ♣) then by rank
    sortBySuit() {
        if (this.sortMode === 'suit') {
            this.sortMode = 'none';
        } else {
            this.sortMode = 'suit';
        }

        if (this.sortMode === 'suit') {
            const suitOrder = { spades: 0, hearts: 1, diamonds: 2, clubs: 3 };
            this.hand.sort((a, b) => {
                const suitDiff = suitOrder[a.suit] - suitOrder[b.suit];
                if (suitDiff !== 0) return suitDiff;
                return RANK_VALUES[b.rank] - RANK_VALUES[a.rank];
            });
        }

        this.updateSortButtons();
        this.renderHand(false); // No animation when sorting
    }

    // Update sort button active states
    updateSortButtons() {
        this.els.btnSortRank.classList.toggle('active', this.sortMode === 'rank');
        this.els.btnSortSuit.classList.toggle('active', this.sortMode === 'suit');
    }

    // Start a new round
    startRound() {
        this.deck.reset();
        this.hand = this.deck.draw(this.maxHandSize);
        this.currentScore = 0;
        this.handsLeft = 4;
        this.discardsLeft = 3;

        this.updateTargetScore();
        this.updateUI();
        this.renderHand();
    }

    updateTargetScore() {
        // Target score increases with ante and blind
        const baseScore = 300;
        const anteMultiplier = Math.pow(1.5, this.ante - 1);
        const blindMultiplier = [1, 1.5, 2][this.blind - 1];

        this.targetScore = Math.floor(baseScore * anteMultiplier * blindMultiplier);
    }

    // Render hand cards
    renderHand(animate = true) {
        this.els.handCards.innerHTML = '';

        this.hand.forEach((card, index) => {
            const cardEl = this.createCardElement(card);

            // Only add dealing animation when animate is true (initial deal, after play/discard)
            if (animate) {
                cardEl.style.animationDelay = `${index * 50}ms`;
                cardEl.classList.add('dealing');
            }

            cardEl.addEventListener('click', () => this.toggleCardSelection(card));
            this.els.handCards.appendChild(cardEl);
        });

        this.updateSelectedDisplay();
    }

    createCardElement(card) {
        const el = document.createElement('div');
        el.className = `card ${card.suit}`;
        el.dataset.id = card.id;

        if (card.selected) {
            el.classList.add('selected');
        }

        // Face card styling
        if (['J', 'Q', 'K'].includes(card.rank)) {
            el.classList.add('face');
        }

        el.innerHTML = `
            <div class="card-corner top">
                <span class="card-rank">${card.rank}</span>
                <span class="card-suit">${card.getSuitSymbol()}</span>
            </div>
            <div class="card-center">${card.getSuitSymbol()}</div>
            <div class="card-corner bottom">
                <span class="card-rank">${card.rank}</span>
                <span class="card-suit">${card.getSuitSymbol()}</span>
            </div>
        `;

        return el;
    }

    toggleCardSelection(card) {
        const selectedCount = this.hand.filter(c => c.selected).length;

        if (card.selected) {
            card.selected = false;
        } else if (selectedCount < this.maxPlayCards) {
            card.selected = true;
        }

        this.renderHand(false); // No animation when just selecting
        this.updateButtons();
    }

    updateSelectedDisplay() {
        const selected = this.hand.filter(c => c.selected);
        this.els.selectedCards.innerHTML = '';

        selected.forEach(card => {
            const cardEl = this.createCardElement(card);
            this.els.selectedCards.appendChild(cardEl);
        });

        // Show hand preview
        if (selected.length > 0) {
            const result = this.evaluator.evaluate(selected);
            if (result) {
                this.els.handResult.querySelector('.hand-name').textContent = result.nameKr;
                this.els.handResult.querySelector('.hand-score').textContent =
                    `${result.chips} × ${result.mult}`;
                this.els.handResult.classList.add('show');
            }
        } else {
            this.els.handResult.classList.remove('show');
        }
    }

    updateButtons() {
        const selectedCount = this.hand.filter(c => c.selected).length;
        this.els.btnPlay.disabled = selectedCount === 0 || this.handsLeft <= 0;
        this.els.btnDiscard.disabled = selectedCount === 0 || this.discardsLeft <= 0;
    }

    // Play selected hand
    playHand() {
        const selected = this.hand.filter(c => c.selected);
        if (selected.length === 0) return;

        // Evaluate hand
        let result = this.evaluator.evaluate(selected);

        // Apply joker effects
        result = applyJokerEffects(result, selected, this);

        // Show score popup
        this.showScorePopup(result);

        // Add score
        this.currentScore += result.score;
        this.handsLeft--;

        // Remove played cards from hand
        this.hand = this.hand.filter(c => !c.selected);

        // Draw new cards
        const needed = this.maxHandSize - this.hand.length;
        if (needed > 0 && this.deck.remaining() > 0) {
            const newCards = this.deck.draw(Math.min(needed, this.deck.remaining()));
            this.hand.push(...newCards);
        }

        // Update UI after animation
        setTimeout(() => {
            this.updateUI();
            this.renderHand();
            this.checkRoundEnd();
        }, 1500);
    }

    showScorePopup(result) {
        const popup = this.els.scorePopup;
        popup.querySelector('.popup-hand').textContent = result.nameKr;
        popup.querySelector('.chips').textContent = result.chips;
        popup.querySelector('.mult').textContent = result.mult;
        popup.querySelector('.total').textContent = result.score;

        popup.classList.add('show');

        setTimeout(() => {
            popup.classList.remove('show');
        }, 1200);
    }

    // Discard selected cards
    discardCards() {
        const selected = this.hand.filter(c => c.selected);
        if (selected.length === 0 || this.discardsLeft <= 0) return;

        this.discardsLeft--;

        // Remove discarded cards
        this.hand = this.hand.filter(c => !c.selected);

        // Draw new cards
        const needed = this.maxHandSize - this.hand.length;
        if (needed > 0 && this.deck.remaining() > 0) {
            const newCards = this.deck.draw(Math.min(needed, this.deck.remaining()));
            this.hand.push(...newCards);
        }

        this.updateUI();
        this.renderHand();
    }

    checkRoundEnd() {
        if (this.currentScore >= this.targetScore) {
            // Win - go to shop
            this.money += this.calculateReward();
            setTimeout(() => this.openShop(), 500);
        } else if (this.handsLeft <= 0) {
            // Lose
            this.gameOver();
        }
    }

    calculateReward() {
        // Base reward plus ante bonus
        return 3 + this.ante;
    }

    // Shop
    openShop() {
        this.shop.generateItems(2);
        this.renderShopItems();
        this.els.shopOverlay.classList.add('show');
    }

    renderShopItems() {
        this.els.shopItems.innerHTML = '';

        this.shop.items.forEach((item, index) => {
            const el = document.createElement('div');
            el.className = `shop-item ${item.sold ? 'sold' : ''}`;

            el.innerHTML = `
                <div class="item-icon">${item.data.icon}</div>
                <div class="item-name">${item.data.nameKr}</div>
                <div class="item-desc">${item.data.descKr}</div>
                <div class="item-price">$${item.data.cost}</div>
            `;

            if (!item.sold) {
                el.addEventListener('click', () => this.buyShopItem(index));
            }

            this.els.shopItems.appendChild(el);
        });
    }

    buyShopItem(index) {
        if (this.shop.buyItem(index)) {
            this.updateUI();
            this.renderShopItems();
            this.renderJokers();
        }
    }

    renderJokers() {
        const slots = this.els.jokerSlots.querySelectorAll('.joker-slot');

        slots.forEach((slot, index) => {
            slot.innerHTML = '';
            slot.classList.add('empty');

            if (this.jokers[index]) {
                slot.classList.remove('empty');
                const joker = JOKERS[this.jokers[index]];

                slot.innerHTML = `
                    <div class="joker-card">
                        <div class="joker-icon">${joker.icon}</div>
                        <div class="joker-name">${joker.nameKr}</div>
                    </div>
                `;
            }
        });
    }

    nextRound() {
        this.els.shopOverlay.classList.remove('show');

        // Advance blind
        this.blind++;
        if (this.blind > 3) {
            this.blind = 1;
            this.ante++;
        }

        this.round++;
        this.startRound();
    }

    gameOver() {
        this.els.finalAnte.textContent = this.ante;
        this.els.finalScore.textContent = this.currentScore;
        this.els.gameoverOverlay.classList.add('show');
    }

    restart() {
        this.els.gameoverOverlay.classList.remove('show');
        this.ante = 1;
        this.blind = 1;
        this.round = 1;
        this.money = 4;
        this.jokers = [];

        this.renderJokers();
        this.startRound();
    }

    updateUI() {
        this.els.ante.textContent = this.ante;
        this.els.blindName.textContent = ['Small Blind', 'Big Blind', 'Boss Blind'][this.blind - 1];
        this.els.targetScore.textContent = this.targetScore.toLocaleString();
        this.els.currentScore.textContent = this.currentScore.toLocaleString();
        this.els.money.textContent = this.money;
        this.els.handsLeft.textContent = this.handsLeft;
        this.els.discardsLeft.textContent = this.discardsLeft;

        this.updateButtons();
    }
}

// Initialize game when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    window.game = new Game();
});
