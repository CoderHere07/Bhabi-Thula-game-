import { Text, TextInput, View } from "react-native";
import bs, { COLORS } from "../styles/bootstrap";

export default function InputField({
    label,
    value,
    onChangeText,
    placeholder,
    icon: Icon
}) {
    return (
        <View style={[bs.mb5, { width: "100%" }]}>
            <View style={[bs.row, bs.mb3, bs.gap2]}>
                {Icon && <Icon size={16} color={COLORS.textMuted} />}
                <Text style={bs.label}>{label}</Text>
            </View>
            <TextInput
                style={bs.formControl}
                value={value}
                onChangeText={onChangeText}
                placeholder={placeholder}
                placeholderTextColor="#475569"
                maxLength={15}
            />
        </View>
    );
}
