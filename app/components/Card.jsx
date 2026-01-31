import {
    StyleSheet,
    Text,
    TouchableOpacity,
    useWindowDimensions,
    View,
} from "react-native";

const Card = ({
  card,
  onPress,
  disabled,
  isHighlighted,
  isPlayable = true,
}) => {
  const { width } = useWindowDimensions();
  const isMobile = width < 768;
  const isTablet = width >= 768 && width < 1024;

  // Responsive card size based on screen
  const getCardSize = () => {
    let cardBaseW;
    if (isMobile) {
      cardBaseW = width * 0.12;
    } else if (isTablet) {
      cardBaseW = Math.min(width * 0.08, 100);
    } else {
      cardBaseW = Math.min(width * 0.06, 120);
    }

    const cardH = cardBaseW * 1.4;
    const maxHeight = useWindowDimensions().height * 0.2; // Cap height at 20% of screen height

    if (cardH > maxHeight) {
      return {
        width: maxHeight / 1.4,
        height: maxHeight,
      };
    }

    return {
      width: cardBaseW,
      height: cardH,
    };
  };

  const { suit, rank } = card;
  const isRed = suit === "HEARTS" || suit === "DIAMONDS";
  const color = isRed ? "#dc2626" : "#1e293b";
  const symbol = { SPADES: "♠", HEARTS: "♥", DIAMONDS: "♦", CLUBS: "♣" }[suit];
  const { width: CARD_W, height: CARD_H } = getCardSize();

  const getFontSize = (baseSize) => {
    if (isMobile) return baseSize;
    if (isTablet) return baseSize * 1.2;
    return baseSize * 1.5;
  };

  return (
    <TouchableOpacity
      activeOpacity={1}
      onPress={onPress}
      disabled={disabled || !isPlayable}
      style={[
        styles.card,
        { width: CARD_W, height: CARD_H },
        !isPlayable && styles.nonPlayable,
        isHighlighted && styles.high,
      ]}
    >
      {/* Blur overlay for non-playable cards */}
      {!isPlayable && <View style={styles.blurOverlay} />}

      <View style={styles.cardInner}>
        {/* Top Left */}
        <View style={[styles.corner, styles.topCorner]}>
          <Text style={[styles.rank, { color, fontSize: getFontSize(12) }]}>
            {rank}
          </Text>
          <Text style={[styles.suit, { color, fontSize: getFontSize(12) }]}>
            {symbol}
          </Text>
        </View>

        {/* Center Symbol */}
        <Text style={[styles.centerSuit, { color, fontSize: getFontSize(25) }]}>
          {symbol}
        </Text>

        {/* Bottom Right */}
        <View style={[styles.corner, styles.bottomCorner]}>
          <Text
            style={[styles.bottomSuit, { color, fontSize: getFontSize(12) }]}
          >
            {symbol}
          </Text>
          <Text
            style={[styles.bottomRank, { color, fontSize: getFontSize(12) }]}
          >
            {rank}
          </Text>
        </View>
      </View>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  card: {
    backgroundColor: "#fff",
    borderRadius: 6,
    elevation: 5,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 4,
    borderWidth: 1,
    borderColor: "#d1d5db",
    overflow: "hidden",
  },
  cardInner: {
    flex: 1,
    padding: 4,
    justifyContent: "center",
    alignItems: "center",
  },
  nonPlayable: {
    // Keep original card appearance but with blur overlay
  },
  high: {
    borderColor: "#fbbf24", // Gold border
    borderWidth: 3,
    transform: [{ translateY: -15 }], // Pop up effect
    shadowColor: "#fbbf24",
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.8,
    shadowRadius: 10,
    elevation: 15,
  },
  blurOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: "rgba(255, 255, 255, 0.7)",
  },
  corner: {
    position: "absolute",
    alignItems: "center",
  },
  topCorner: {
    top: 4,
    left: 4,
  },
  bottomCorner: {
    bottom: 4,
    right: 4,
  },
  rank: {
    fontWeight: "800",
    lineHeight: 12,
  },
  suit: {
    lineHeight: 12,
  },
  bottomRank: {
    fontWeight: "800",
    lineHeight: 12,
  },
  bottomSuit: {
    lineHeight: 12,
  },
  centerSuit: {
    // fontSize will be set dynamically
  },
});

export default Card;
