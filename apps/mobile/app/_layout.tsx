import { Stack } from "expo-router";

export default function RootLayout() {
  return (
    <Stack
      screenOptions={{
        headerStyle: { backgroundColor: "#fff7ed" },
        headerTintColor: "#7c2d12",
        contentStyle: { backgroundColor: "#fffbf5" }
      }}
    />
  );
}
