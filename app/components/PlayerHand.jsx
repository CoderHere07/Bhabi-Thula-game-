import { StyleSheet, useWindowDimensions, View } from "react-native";
import Card from "./Card.jsx";

const SUIT_ORDER = { HEARTS: 0, SPADES: 1, DIAMONDS: 2, CLUBS: 3 };

const PlayerHand = ({ cards, onCardPress, isTurn, ledSuit }) => {
  const { width } = useWindowDimensions();
  const sidePadding = 40;
  const availableWidth = width - sidePadding;

  const sortedCards = [...cards].sort((a, b) => {
    if (SUIT_ORDER[a.suit] !== SUIT_ORDER[b.suit]) {
      return SUIT_ORDER[a.suit] - SUIT_ORDER[b.suit];
    }
    return a.value - b.value;
  });

  const hasLedSuit = ledSuit && cards.some((c) => c.suit === ledSuit);

  // Calculate dynamic overlap
  // Replicating card width logic from Card.jsx for consistency
  const isMobile = width < 768;
  const isTablet = width >= 768 && width < 1024;
  let cardWidth;
  if (isMobile) {
    cardWidth = width * 0.12;
  } else if (isTablet) {
    cardWidth = Math.min(width * 0.08, 100);
  } else {
    cardWidth = Math.min(width * 0.06, 120);
  }

  const totalCards = sortedCards.length;
  let overlapMargin = 0;

  if (totalCards > 1) {
    const totalNeededWidth = totalCards * cardWidth;
    if (totalNeededWidth > availableWidth) {
      // How much we need to overlap to fit
      const excess = totalNeededWidth - availableWidth;
      overlapMargin = -(excess / (totalCards - 1));
    } else {
      // Small spacing if they fit easily
      overlapMargin = 5;
    }
  }

  return (
    <View
      style={[
        styles.container,
        { width: width, paddingHorizontal: sidePadding / 2 },
      ]}
    >
      {sortedCards.map((c, i) => {
        const playable = !ledSuit || !hasLedSuit || c.suit === ledSuit;

        return (
          <View
            key={c.id}
            style={[
              styles.cardWrapper,
              {
                marginLeft: i === 0 ? 0 : overlapMargin,
                zIndex: i,
              },
            ]}
          >
            <Card
              card={c}
              onPress={() => onCardPress(c)}
              disabled={!isTurn}
              isPlayable={playable}
              isHighlighted={isTurn && playable}
            />
          </View>
        );
      })}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    paddingVertical: 10,
  },
  cardWrapper: {
    // Individual card wrapper
  },
});

export default PlayerHand;
