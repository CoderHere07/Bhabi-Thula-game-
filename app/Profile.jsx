import { useRouter } from "expo-router";
import { Edit3, PlayCircle } from "lucide-react-native";
import { useState } from "react";
import {KeyboardAvoidingView,Platform,Text,useWindowDimensions,View} from "react-native";
import AvatarSelector from "./components/AvatarSelector";
import InputField from "./components/InputField";
import MainLayout from "./components/MainLayout";
import PrimaryButton from "./components/PrimaryButton";
import bs, { COLORS } from "./styles/bootstrap";

const EMOJIS = ["👤", "😎", "🎮", "🃏", "👑", "🔥", "⭐️", "🍀"];

export default function Profile() {
  const router = useRouter();
  const { width } = useWindowDimensions();
  const [name, setName] = useState("Player");
  const [selectedEmoji, setSelectedEmoji] = useState("👤");

  const handlePlayNow = () => {
    router.push({
      pathname: "/table",
      params: { name, emoji: selectedEmoji },
    });
  };

  const isDesktop = width > 768;

  return (
    <MainLayout>
      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : "height"}
        style={{ width: "100%", alignItems: "center" }}
      >
        <View style={[bs.card, isDesktop && { maxWidth: 500 }]}>
          <Text style={[bs.h1, bs.mb5]}>
            USER <Text style={{ color: COLORS.primary }}>PROFILE</Text>
          </Text>

          <AvatarSelector
            selectedEmoji={selectedEmoji}
            onSelect={setSelectedEmoji}
            emojis={EMOJIS}
          />

          <InputField
            label="DISPLAY NAME"
            value={name}
            onChangeText={setName}
            placeholder="Enter your name"
            icon={Edit3}
          />

          <PrimaryButton
            onPress={handlePlayNow}
            title="PLAY NOW"
            icon={PlayCircle}
          />
        </View>
      </KeyboardAvoidingView>
    </MainLayout>
  );
}
