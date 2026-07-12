import { useLocalSearchParams } from "expo-router";
import { useEffect, useState } from "react";
import { ActivityIndicator, ScrollView, Text, View } from "react-native";
import { demoRequest } from "../src/data/demo-request";
import { fetchTracking, type TrackingResult } from "../src/lib/request-api";

export default function StatusScreen() {
  const params = useLocalSearchParams<{ trackingCode?: string }>();
  const trackingCode = params.trackingCode ? String(params.trackingCode) : demoRequest.trackingCode;
  const [loading, setLoading] = useState(Boolean(params.trackingCode));
  const [error, setError] = useState("");
  const [request, setRequest] = useState<TrackingResult | null>(null);

  useEffect(() => {
    let active = true;

    async function load() {
      if (!params.trackingCode) {
        setRequest(demoRequest);
        setLoading(false);
        return;
      }

      try {
        const result = await fetchTracking(trackingCode);
        if (active) {
          setRequest(result);
          setError("");
        }
      } catch (requestError) {
        if (active) {
          setError(requestError instanceof Error ? requestError.message : "Unable to load tracking.");
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    }

    void load();

    return () => {
      active = false;
    };
  }, [params.trackingCode, trackingCode]);

  return (
    <ScrollView contentContainerStyle={{ padding: 20, gap: 16 }}>
      <View style={{ gap: 8 }}>
        <Text style={{ fontSize: 28, fontWeight: "800", color: "#7c2d12" }}>Request Status</Text>
        <Text style={{ color: "#9a3412", lineHeight: 22 }}>
          Tracking code: {trackingCode}
        </Text>
      </View>

      {loading ? (
        <View style={{ backgroundColor: "#ffffff", borderRadius: 18, padding: 20, alignItems: "center", gap: 10 }}>
          <ActivityIndicator color="#c2410c" />
          <Text style={{ color: "#7c2d12" }}>Loading request status...</Text>
        </View>
      ) : null}

      {error ? (
        <View style={{ backgroundColor: "#fef2f2", borderRadius: 18, padding: 16, gap: 8 }}>
          <Text style={{ fontWeight: "700", color: "#b91c1c" }}>Tracking unavailable</Text>
          <Text style={{ color: "#991b1b" }}>{error}</Text>
        </View>
      ) : null}

      {request ? (
        <View style={{ backgroundColor: "#ffffff", borderRadius: 18, padding: 16, gap: 10 }}>
          <Text style={{ fontSize: 16, fontWeight: "700", color: "#431407" }}>{request.routeSummary}</Text>
          <Text style={{ color: "#7c2d12" }}>Current status: {request.status}</Text>
          <Text style={{ color: "#7c2d12" }}>Request type: {request.requestType}</Text>
          <Text style={{ color: "#7c2d12" }}>Items: {request.itemList}</Text>
          <Text style={{ color: "#7c2d12" }}>Window: {request.preferredTimeWindow}</Text>
          <Text style={{ color: "#7c2d12" }}>Runner: {request.runnerName ?? "Pending assignment"}</Text>
          <Text style={{ color: "#7c2d12" }}>Updated: {new Date(request.updatedAt).toLocaleString("en-GB")}</Text>
        </View>
      ) : null}
    </ScrollView>
  );
}
