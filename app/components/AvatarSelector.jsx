import { StyleSheet, Text, TouchableOpacity, View } from "react-native";
import bs, { COLORS } from "../styles/bootstrap";

export default function AvatarSelector({ selectedEmoji, onSelect, emojis }) {
    return (
        <View style={[bs.center, bs.mb5]}>
            <View style={styles.mainAvatar}>
                <Text style={styles.mainAvatarEmoji}>{selectedEmoji}</Text>
            </View>
            <View style={[bs.row, { flexWrap: "wrap", justifyContent: "center", gap: 10 }]}>
                {emojis.map((emoji) => (
                    <TouchableOpacity
                        key={emoji}
                        onPress={() => onSelect(emoji)}
                        style={[
                            styles.emojiItem,
                            selectedEmoji === emoji && styles.emojiItemActive,
                        ]}
                    >
                        <Text style={styles.emojiText}>{emoji}</Text>
                    </TouchableOpacity>
                ))}
            </View>
        </View>
    );
}

const styles = StyleSheet.create({
    mainAvatar: {
        width: 100,
        height: 100,
        borderRadius: 50,
        backgroundColor: "#3b82f6",
        justifyContent: "center",
        alignItems: "center",
        marginBottom: 20,
        borderWidth: 4,
        borderColor: COLORS.primary,
    },
    mainAvatarEmoji: { fontSize: 50 },
    emojiItem: {
        width: 45,
        height: 45,
        borderRadius: 22.5,
        backgroundColor: COLORS.inputBg,
        justifyContent: "center",
        alignItems: "center",
        borderWidth: 2,
        borderColor: "transparent",
    },
    emojiItemActive: {
        borderColor: COLORS.primary,
        backgroundColor: "#334155",
    },
    emojiText: { fontSize: 20 },
});
