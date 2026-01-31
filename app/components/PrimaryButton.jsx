import { LinearGradient } from "expo-linear-gradient";
import { Text, TouchableOpacity } from "react-native";
import bs, { COLORS } from "../styles/bootstrap";

export default function PrimaryButton({ onPress, title, icon: Icon }) {
    return (
        <TouchableOpacity onPress={onPress} style={bs.btn}>
            <LinearGradient
                colors={[COLORS.primary, COLORS.primaryDark]}
                style={bs.btnContent}
            >
                {Icon && <Icon color="#000" size={24} />}
                <Text style={[bs.btnText, { color: COLORS.textDark }]}>{title}</Text>
            </LinearGradient>
        </TouchableOpacity>
    );
}
