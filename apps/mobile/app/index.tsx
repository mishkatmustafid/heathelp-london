import { Link } from "expo-router";
import { ScrollView, Text, View } from "react-native";
import { allowedEarlyCategories, blockedRequestTypes } from "../src/constants/safety";

function SectionTitle({ children }: { children: string }) {
  return <Text style={{ fontSize: 18, fontWeight: "700", color: "#7c2d12" }}>{children}</Text>;
}

export default function HomeScreen() {
  return (
    <ScrollView contentContainerStyle={{ padding: 20, gap: 20 }}>
      <View style={{ gap: 8 }}>
        <Text style={{ fontSize: 30, fontWeight: "800", color: "#7c2d12" }}>HeatHelp London</Text>
        <Text style={{ fontSize: 16, lineHeight: 24, color: "#9a3412" }}>
          Local errands and cooling support during hot weather.
        </Text>
      </View>

      <View style={{ backgroundColor: "#ffffff", borderRadius: 18, padding: 16, gap: 10 }}>
        <SectionTitle>Customer MVP</SectionTitle>
        <Text style={{ color: "#431407", lineHeight: 22 }}>
          Submit a structured request, keep it within the safety rules, and track status updates from approval through delivery.
        </Text>
        <Link href="/request" style={{ color: "#c2410c", fontWeight: "700" }}>
          Open request preview
        </Link>
        <Link href="/status" style={{ color: "#c2410c", fontWeight: "700" }}>
          Open status preview
        </Link>
      </View>

      <View style={{ backgroundColor: "#fff7ed", borderRadius: 18, padding: 16, gap: 10 }}>
        <SectionTitle>Allowed Early Categories</SectionTitle>
        {allowedEarlyCategories.map((item) => (
          <Text key={item} style={{ color: "#7c2d12" }}>
            - {item}
          </Text>
        ))}
      </View>

      <View style={{ backgroundColor: "#ffedd5", borderRadius: 18, padding: 16, gap: 10 }}>
        <SectionTitle>Blocked or Flagged</SectionTitle>
        {blockedRequestTypes.map((item) => (
          <Text key={item} style={{ color: "#7c2d12" }}>
            - {item}
          </Text>
        ))}
      </View>
    </ScrollView>
  );
}
