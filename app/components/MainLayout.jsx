import { LinearGradient } from "expo-linear-gradient";
import { SafeAreaView, StyleSheet, View } from "react-native";
import bs, { COLORS } from "../styles/bootstrap";

export default function MainLayout({ children }) {
    return (
        <View style={bs.container}>
            <LinearGradient
                colors={[COLORS.bgDarker, COLORS.bgDark]}
                style={StyleSheet.absoluteFill}
            />
            <SafeAreaView style={[bs.safeArea, bs.center]}>
                {children}
            </SafeAreaView>
        </View>
    );
}
