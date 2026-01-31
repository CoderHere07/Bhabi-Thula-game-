import { LinearGradient } from "expo-linear-gradient";
import { useRouter } from "expo-router";
import { Home, RefreshCw, Trophy } from "lucide-react-native";
import { useEffect, useRef, useState } from "react";
import {
    SafeAreaView,
    StyleSheet,
    Text,
    TouchableOpacity,
    useWindowDimensions,
    View
} from "react-native";
import {
    createDeck,
    dealCards,
    findAceOfSpadesPlayer,
    shuffle,
} from "../utils/deckUtils";
import Card from "./Card.jsx";
import PlayerHand from "./PlayerHand.jsx";

const Table = ({ userProfile = { name: "Player", emoji: "👤" } }) => {
  const router = useRouter();
  const { width, height } = useWindowDimensions();
  const [hands, setHands] = useState([[], [], [], []]);
  const [turn, setTurn] = useState(-1);
  const [pile, setPile] = useState([]);
  const [led, setLed] = useState(null);
  const [bhabhi, setBhabhi] = useState(null);
  const [message, setMessage] = useState("Wait for Ace of Spades...");
  const [isFirstTurn, setIsFirstTurn] = useState(true);
  const processingTurn = useRef(false);
  const cardUsageCount = useRef({});

  const init = () => {
    const deck = shuffle(createDeck());
    const dHands = dealCards(deck);
    setHands(dHands);
    const starter = findAceOfSpadesPlayer(dHands);
    setTurn(starter);
    setPile([]);
    setLed(null);
    setBhabhi(null);
    setIsFirstTurn(true);
    setMessage(
      starter === 0
        ? "Your Turn (Ace of Spades Required)"
        : `Bot ${starter} starts with Ace of Spades`,
    );
    processingTurn.current = false;
    cardUsageCount.current = {};
  };

  useEffect(() => {
    init();
  }, []);

  // Reset processing lock when turn changes
  useEffect(() => {
    processingTurn.current = false;
  }, [turn]);

  const play = (pIdx, card) => {
    // Strict checks to prevent duplicates or ghost turns
    if (pIdx !== turn || bhabhi !== null || processingTurn.current) return;

    processingTurn.current = true;

    // Safety check: ensure card is in local hand state
    if (!hands[pIdx].some((c) => c.id === card.id)) {
      processingTurn.current = false;
      return;
    }

    // Track usage to enforce limits
    cardUsageCount.current[card.id] =
      (cardUsageCount.current[card.id] || 0) + 1;

    // Ace of Spades First Turn Rule
    if (isFirstTurn) {
      if (card.rank !== "A" || card.suit !== "SPADES") {
        if (pIdx === 0) setMessage("First card must be Ace of Spades!");
        processingTurn.current = false;
        return;
      }
      setIsFirstTurn(false);
    }

    const hasSuit = hands[pIdx].some((c) => c.suit === led);
    if (led && hasSuit && card.suit !== led) {
      if (pIdx === 0) setMessage("You must follow suit!");
      processingTurn.current = false;
      return;
    }

    const isThoka = led && card.suit !== led;
    const newPile = [...pile, { pIdx, card }];
    setPile(newPile);

    setHands((prev) => {
      const h = [...prev];
      h[pIdx] = h[pIdx].filter((c) => c.id !== card.id);
      return h;
    });

    if (isThoka) {
      handleThoka(newPile, led);
    } else {
      if (newPile.length === 1) setLed(card.suit);

      // Calculate active players (those who had cards at start of this action)
      const activePlayers = hands.filter((h) => h.length > 0).length;

      if (newPile.length < activePlayers) {
        moveToNextTurn(pIdx);
      } else {
        handleRoundEnd(newPile, card.suit);
      }
    }
  };

  const moveToNextTurn = (currentIdx) => {
    let next = (currentIdx + 1) % 4;
    let count = 0;
    // Skip players with no cards
    while (hands[next].length === 0 && count < 4) {
      next = (next + 1) % 4;
      count++;
    }
    setTurn(next);
    const nextName = next === 0 ? userProfile.name : `Bot ${next}`;
    setMessage(next === 0 ? "Your Turn" : `${nextName}'s Turn`);
  };

  const handleThoka = (currentPile, leadSuit) => {
    setMessage("THOKA! (Penalty)");
    setTurn(-1);
    setTimeout(() => {
      const matching = currentPile.filter((p) => p.card.suit === leadSuit);
      const penaltyPlayer = matching.reduce(
        (m, c) => (c.card.value >= m.card.value ? c : m),
        matching[0],
      );

      setHands((prev) => {
        const h = [...prev];
        h[penaltyPlayer.pIdx] = [
          ...h[penaltyPlayer.pIdx],
          ...currentPile.map((p) => p.card),
        ];
        return h;
      });

      setPile([]);
      setLed(null);
      setTurn(penaltyPlayer.pIdx);
      const pName =
        penaltyPlayer.pIdx === 0
          ? userProfile.name
          : `Bot ${penaltyPlayer.pIdx}`;
      setMessage(`${pName} takes the cards!`);
    }, 3000);
  };

  const handleRoundEnd = (currentPile, leadSuit) => {
    setTurn(-1);
    setTimeout(() => {
      const win = currentPile.reduce(
        (m, c) => (c.card.value > m.card.value ? c : m),
        currentPile[0],
      );
      setPile([]);
      setLed(null);

      // Bhabhi check: Only one player left with cards?
      const playersWithCards = hands.map((h, i) => ({
        idx: i,
        count: h.length,
      }));
      const remaining = playersWithCards.filter((p) => p.count > 0);

      if (remaining.length === 1) {
        const loserIdx = remaining[0].idx;
        const loserName = loserIdx === 0 ? userProfile.name : `Bot ${loserIdx}`;
        // Delay showing the loser so user can see the last hand
        setTimeout(() => setBhabhi(loserName), 2000);
        return;
      }

      let next = win.pIdx;
      // Next player must have cards
      let safety = 0;
      while (hands[next].length === 0 && safety < 4) {
        next = (next + 1) % 4;
        safety++;
      }

      setTurn(next);
      const wName = next === 0 ? userProfile.name : `Bot ${next}`;
      setMessage(`${wName} won the round`);
    }, 2500);
  };

  useEffect(() => {
    if (turn >= 0 && bhabhi === null) {
      // Check if game already should end
      const remaining = hands.filter((h) => h.length > 0).length;
      if (remaining === 1 && turn !== -1) {
        const loserIdx = hands.findIndex((h) => h.length > 0);
        const loserName = loserIdx === 0 ? userProfile.name : `Bot ${loserIdx}`;
        setTimeout(() => setBhabhi(loserName), 2000);
        return;
      }

      // Bot Turn
      if (turn > 0) {
        const timer = setTimeout(
          () => {
            const h = hands[turn];
            if (!h.length) return moveToNextTurn(turn);

            // Filter out cards played too often (Max 2 times) to prevent loops
            const getValidCards = (cards) => {
              const valid = cards.filter(
                (c) => (cardUsageCount.current[c.id] || 0) < 2,
              );
              return valid.length > 0 ? valid : cards;
            };

            let bestCard;
            if (isFirstTurn) {
              bestCard = h.find((c) => c.rank === "A" && c.suit === "SPADES");
              if (!bestCard) bestCard = h[0];
            } else {
              // Advanced "Pro" Bot Logic with Anti-Loop Filter
              if (led) {
                // FOLLOWING SUIT
                const matching = h.filter((c) => c.suit === led);

                if (matching.length > 0) {
                  // Have suit. Apply usage limit filter.
                  const candidates = getValidCards(matching);

                  const pileSuit = pile.filter((p) => p.card.suit === led);
                  const currentMax =
                    pileSuit.length > 0
                      ? Math.max(...pileSuit.map((p) => p.card.value))
                      : -1;

                  // DUCK Strategy
                  const safeCards = candidates.filter(
                    (c) => c.value < currentMax,
                  );

                  if (safeCards.length > 0 && currentMax > -1) {
                    bestCard = [...safeCards].sort(
                      (a, b) => b.value - a.value,
                    )[0];
                  } else {
                    // WIN/DUMP
                    bestCard = [...candidates].sort(
                      (a, b) => b.value - a.value,
                    )[0];
                  }
                } else {
                  // THOKA: No suit. Filter whole hand.
                  const candidates = getValidCards(h);
                  // Brutal Dump
                  bestCard = [...candidates].sort(
                    (a, b) => b.value - a.value,
                  )[0];
                }
              } else {
                // LEADING
                const candidates = getValidCards(h);
                // Safety First: Play lowest
                bestCard = [...candidates].sort((a, b) => a.value - b.value)[0];
              }
            }

            play(turn, bestCard);
          },
          1000 + Math.random() * 500,
        );
        return () => clearTimeout(timer);
      }
    }
  }, [turn, pile, led, isFirstTurn, bhabhi, hands]);

  // Dynamic styles based on screen size
  const isDesktop = width > 768;
  const tableWidth = isDesktop ? Math.min(width * 0.7, 800) : width * 0.95;
  const tableHeight = isDesktop ? Math.min(height * 0.4, 400) : height * 0.35;

  return (
    <View style={styles.cnt}>
      <LinearGradient
        colors={["#064e3b", "#022c22"]}
        style={StyleSheet.absoluteFill}
      />

      <SafeAreaView style={styles.safe}>
        <View style={styles.header}>
          <Text style={styles.logo}>
            BHABHI <Text style={{ color: "#fbbf24" }}>ULTIMATE</Text>
          </Text>
        </View>

        <View style={styles.mainArea}>
          <View style={styles.tableSection}>
            <View
              style={[
                styles.tableOval,
                {
                  width: tableWidth,
                  height: tableHeight,
                  borderRadius: tableWidth / 2,
                },
              ]}
            >
              <LinearGradient
                colors={["#059669", "#065f46", "#047857"]}
                style={[styles.tableInner, { borderRadius: tableWidth / 2 }]}
              />
              <View style={styles.tableTexture} />

              {/* Player/Bot Positions on Table */}
              <View style={styles.bot2Container}>{renderP(2, "Bot 2")}</View>
              <View style={styles.bot1Container}>{renderP(1, "Bot 1")}</View>
              <View style={styles.bot3Container}>{renderP(3, "Bot 3")}</View>
              <View style={styles.playerContainer}>
                {renderP(0, userProfile.name, userProfile.emoji)}
              </View>

              {/* Center Pile */}
              <View style={styles.centerPile}>
                <View style={styles.pileShadow} />
                {pile.map((it, idx) => (
                  <View
                    key={idx}
                    style={[
                      styles.pCard,
                      {
                        transform: [
                          { rotate: `${idx * 30 - 45}deg` },
                          { scale: 0.85 },
                        ],
                      },
                    ]}
                  >
                    <Card card={it.card} disabled />
                  </View>
                ))}
              </View>
            </View>
          </View>

          {/* Player Section - Now non-absolute for flex safety */}
          <View style={styles.playerCardsSection}>
            <PlayerHand
              cards={hands[0]}
              onCardPress={(c) => play(0, c)}
              isTurn={turn === 0}
              ledSuit={led}
            />
          </View>

          {/* Win Overlay (Centered Dialogue Box) */}
          {bhabhi !== null && (
            <View style={styles.over}>
              <View style={styles.modal}>
                <Trophy size={60} color="#fbbf24" style={styles.modalTrophy} />
                <Text style={styles.modalTitle}>GAME OVER</Text>
                <Text style={styles.modalMsg}>{`${bhabhi}\nIS BHABHI!`}</Text>

                <View style={styles.modalButtons}>
                  <TouchableOpacity onPress={init} style={styles.modalBtn}>
                    <LinearGradient
                      colors={["#fbbf24", "#f59e0b"]}
                      style={styles.modalBtnGrad}
                    >
                      <RefreshCw color="#000" size={20} />
                      <Text style={styles.modalBtnText}>NEW GAME</Text>
                    </LinearGradient>
                  </TouchableOpacity>

                  <TouchableOpacity
                    onPress={() => router.replace("/")}
                    style={[styles.modalBtn, styles.modalBtnSecondary]}
                  >
                    <View style={styles.modalBtnGradSecondary}>
                      <Home color="#FFF" size={20} />
                      <Text style={styles.modalBtnTextSecondary}>
                        HOME SCREEN
                      </Text>
                    </View>
                  </TouchableOpacity>
                </View>
              </View>
            </View>
          )}
        </View>

        {/* Message display */}
        {message && message !== "" && !bhabhi && (
          <View style={styles.messageContainer}>
            <Text style={styles.messageText}>{message}</Text>
          </View>
        )}
      </SafeAreaView>
    </View>
  );

  function renderP(i, label, emoji) {
    return (
      <Avatar
        active={turn === i}
        label={label}
        cards={hands[i].length}
        isPlayer={i === 0}
        emoji={emoji}
      />
    );
  }
};

const Avatar = ({ active, label, cards, isPlayer, emoji }) => {
  const bgColor = isPlayer ? "#3b82f6" : "#64748b";
  return (
    <View style={styles.avatarWrapper}>
      <View
        style={[
          styles.ava,
          active && styles.avaActive,
          { backgroundColor: bgColor },
        ]}
      >
        <Text style={styles.avaEmoji}>{emoji || (isPlayer ? "👤" : "🤖")}</Text>
      </View>
      <View style={styles.avaMeta}>
        <Text style={styles.avaLabel} numberOfLines={1}>
          {label}
        </Text>
        <View style={[styles.avaBadge, active && styles.avaBadgeActive]}>
          <Text style={styles.avaBadgeTxt}>{cards}</Text>
        </View>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  cnt: { flex: 1 },
  safe: { flex: 1 },
  header: { paddingVertical: 15, alignItems: "center" },
  logo: {
    color: "#FFF",
    fontSize: 24,
    fontWeight: "900",
    letterSpacing: 6,
    textShadowColor: "rgba(0,0,0,0.5)",
    textShadowRadius: 10,
    textShadowOffset: { width: 0, height: 2 },
  },

  mainArea: {
    flex: 1,
    paddingHorizontal: 10,
  },
  tableSection: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  tableOval: {
    backgroundColor: "#064e3b",
    justifyContent: "center",
    alignItems: "center",
    position: "relative",
    elevation: 30,
    shadowColor: "#000",
    shadowOpacity: 0.6,
    shadowRadius: 20,
    borderWidth: 10,
    borderColor: "#1e293b",
  },
  tableInner: {
    ...StyleSheet.absoluteFillObject,
    margin: 2,
  },
  tableTexture: {
    ...StyleSheet.absoluteFillObject,
    opacity: 0.1,
    backgroundColor: "transparent",
  },

  bot2Container: { position: "absolute", top: -50 },
  bot1Container: { position: "absolute", left: -40, top: "40%" },
  bot3Container: { position: "absolute", right: -40, top: "40%" },
  playerContainer: { position: "absolute", bottom: -52 }, // Precise on 10px border

  playerCardsSection: {
    width: "100%",
    justifyContent: "center",
    alignItems: "center",
    paddingBottom: 10,
  },

  centerPile: {
    width: 140,
    height: 140,
    justifyContent: "center",
    alignItems: "center",
  },
  //pileShadow: { width: 160, height: 160, borderRadius: 80, backgroundColor: 'rgba(0,0,0,0.3)', position: 'absolute' },
  pCard: { position: "absolute" },

  messageContainer: {
    position: "absolute",
    top: 80,
    alignSelf: "center",
    paddingVertical: 12,
    paddingHorizontal: 20,
    backgroundColor: "rgba(0,0,0,0.7)",
    borderRadius: 20,
    alignItems: "center",
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.1)",
    zIndex: 100,
  },
  messageText: {
    color: "#fbbf24",
    fontSize: 14,
    fontWeight: "bold",
    textAlign: "center",
  },

  avatarWrapper: { alignItems: "center", width: 80 },
  ava: {
    width: 60,
    height: 60,
    borderRadius: 30,
    justifyContent: "center",
    alignItems: "center",
    borderWidth: 3,
    borderColor: "transparent",
  },
  avaActive: { borderColor: "#fbbf24" },
  avaEmoji: { fontSize: 32 },
  avaMeta: { alignItems: "center", marginTop: 5 },
  avaLabel: { color: "#f8fafc", fontSize: 12, fontWeight: "700" },
  avaBadge: {
    backgroundColor: "#475569",
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 10,
    marginTop: 4,
  },
  avaBadgeActive: { backgroundColor: "#fbbf24" },
  avaBadgeTxt: { color: "#FFF", fontSize: 11, fontWeight: "800" },

  over: {
    ...StyleSheet.absoluteFillObject,
    zIndex: 1000,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "rgba(0,0,0,0.85)",
  },
  modal: {
    width: "85%",
    maxWidth: 400,
    backgroundColor: "#1e293b",
    borderRadius: 30,
    padding: 30,
    alignItems: "center",
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.1)",
    shadowColor: "#fbbf24",
    shadowOpacity: 0.3,
    shadowRadius: 30,
    elevation: 20,
  },
  modalTrophy: { marginBottom: 15 },
  modalTitle: {
    color: "#94a3b8",
    fontSize: 14,
    fontWeight: "900",
    letterSpacing: 3,
    marginBottom: 5,
  },
  modalMsg: {
    color: "#fbbf24",
    fontSize: 28,
    fontWeight: "900",
    textAlign: "center",
    marginBottom: 30,
    letterSpacing: 1,
  },
  modalButtons: { width: "100%", gap: 15 },
  modalBtn: { borderRadius: 15, overflow: "hidden" },
  modalBtnGrad: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 15,
    gap: 10,
  },
  modalBtnText: { color: "#000", fontWeight: "900", fontSize: 16 },
  modalBtnSecondary: { borderWidth: 1, borderColor: "#334155" },
  modalBtnGradSecondary: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 15,
    gap: 10,
    backgroundColor: "#0f172a",
  },
  modalBtnTextSecondary: { color: "#FFF", fontWeight: "800", fontSize: 16 },
});

export default Table;
