import { useLocalSearchParams } from "expo-router";
import Table from "./components/Table.jsx";

export default function Game() {
  const params = useLocalSearchParams();
  const userProfile = {
    name: params.name || "You",
    emoji: params.emoji || "👤",
  };

  return <Table userProfile={userProfile} />;
}
