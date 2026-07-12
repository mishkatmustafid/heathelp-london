import { zodResolver } from "@hookform/resolvers/zod";
import { useRouter } from "expo-router";
import { Controller, useForm } from "react-hook-form";
import { ScrollView, Switch, Text, TextInput, View } from "react-native";
import { requestDisclaimer } from "../src/constants/safety";
import { mobileEnv } from "../src/lib/env";
import { submitRequest } from "../src/lib/request-api";
import { type MobileRequestFormValues, mobileRequestSchema } from "../src/lib/request-schema";

const requestTypeHints = ["cooling_supplies", "grocery_pickup", "parcel_dropoff", "shop_collection"];

const inputStyle = {
  borderColor: "#fed7aa",
  borderWidth: 1,
  borderRadius: 14,
  paddingHorizontal: 14,
  paddingVertical: 12,
  fontSize: 16,
  backgroundColor: "#ffffff"
} as const;

export default function RequestScreen() {
  const router = useRouter();
  const {
    control,
    handleSubmit,
    formState: { errors, isSubmitting },
    watch,
    setValue,
    setError
  } = useForm<MobileRequestFormValues>({
    resolver: zodResolver(mobileRequestSchema),
    defaultValues: {
      customerName: "",
      customerPhone: "",
      postcode: "",
      requestType: "cooling_supplies",
      pickupLocation: "",
      dropoffLocation: "",
      itemList: "",
      preferredTimeWindow: "After 18:00",
      customerNotes: "",
      confirmSafety: false
    }
  });

  async function onSubmit(values: MobileRequestFormValues) {
    try {
      const result = await submitRequest(values);
      router.push({
        pathname: "/status",
        params: {
          trackingCode: result.trackingCode
        }
      });
    } catch (error) {
      setError("root", {
        message: error instanceof Error ? error.message : "Unable to submit the request."
      });
    }
  }

  return (
    <ScrollView contentContainerStyle={{ padding: 20, gap: 16 }}>
      <View style={{ gap: 8 }}>
        <Text style={{ fontSize: 28, fontWeight: "800", color: "#7c2d12" }}>New Errand Request</Text>
        <Text style={{ color: "#9a3412", lineHeight: 22 }}>
          This screen now posts to the deployed HeatHelp intake API. Set `EXPO_PUBLIC_ADMIN_API_URL` to your Vercel app URL.
        </Text>
      </View>

      {!mobileEnv.adminApiUrl ? (
        <View style={{ backgroundColor: "#fff7ed", borderRadius: 18, padding: 16, gap: 6 }}>
          <Text style={{ fontWeight: "700", color: "#9a3412" }}>Missing API configuration</Text>
          <Text style={{ color: "#7c2d12", lineHeight: 22 }}>
            Add `EXPO_PUBLIC_ADMIN_API_URL` before you try live submission. Example: `https://heathelp-admin.vercel.app`
          </Text>
        </View>
      ) : null}

      {[
        ["customerName", "Customer name", "Your name"],
        ["customerPhone", "Phone", "07..."],
        ["postcode", "Postcode", "E1"],
        ["pickupLocation", "Pickup location", "Tesco Express, Plaistow"],
        ["dropoffLocation", "Drop-off location", "Customer address"],
        ["itemList", "Items", "2x water, 1x ice bag, 1x desk fan"],
        ["preferredTimeWindow", "Preferred time window", "After 18:00"],
        ["customerNotes", "Notes", "Doorstep only, gate code, or anything useful"]
      ].map(([name, label, placeholder]) => (
        <Controller
          key={name}
          control={control}
          name={name as keyof MobileRequestFormValues}
          render={({ field: { onChange, onBlur, value } }) => (
            <View style={{ gap: 6 }}>
              <Text style={{ fontSize: 14, fontWeight: "700", color: "#9a3412" }}>{label}</Text>
              <TextInput
                value={typeof value === "string" ? value : ""}
                onChangeText={onChange}
                onBlur={onBlur}
                placeholder={placeholder}
                multiline={name === "itemList" || name === "customerNotes"}
                numberOfLines={name === "itemList" ? 4 : name === "customerNotes" ? 3 : 1}
                style={inputStyle}
              />
              {errors[name as keyof MobileRequestFormValues] ? (
                <Text style={{ color: "#b91c1c" }}>
                  {String(errors[name as keyof MobileRequestFormValues]?.message ?? "")}
                </Text>
              ) : null}
            </View>
          )}
        />
      ))}

      <View style={{ gap: 8 }}>
        <Text style={{ fontSize: 14, fontWeight: "700", color: "#9a3412" }}>Request type</Text>
        <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 8 }}>
          {requestTypeHints.map((type) => {
            const selected = watch("requestType") === type;
            return (
              <Text
                key={type}
                onPress={() => setValue("requestType", type, { shouldValidate: true })}
                style={{
                  paddingHorizontal: 12,
                  paddingVertical: 10,
                  borderRadius: 999,
                  backgroundColor: selected ? "#c2410c" : "#fff7ed",
                  color: selected ? "#ffffff" : "#7c2d12",
                  fontWeight: "700"
                }}
              >
                {type}
              </Text>
            );
          })}
        </View>
      </View>

      <Controller
        control={control}
        name="confirmSafety"
        render={({ field: { value } }) => (
          <View style={{ backgroundColor: "#ffedd5", borderRadius: 18, padding: 16, gap: 10 }}>
            <Text style={{ fontSize: 16, fontWeight: "700", color: "#7c2d12" }}>Required confirmation</Text>
            <Text style={{ color: "#7c2d12", lineHeight: 22 }}>{requestDisclaimer}</Text>
            <View style={{ flexDirection: "row", alignItems: "center", justifyContent: "space-between" }}>
            <Text style={{ color: "#7c2d12", fontWeight: "700" }}>Confirm safety rules</Text>
              <Switch value={value} onValueChange={(nextValue) => setValue("confirmSafety", nextValue, { shouldValidate: true })} />
            </View>
            {errors.confirmSafety ? <Text style={{ color: "#b91c1c" }}>{errors.confirmSafety.message}</Text> : null}
          </View>
        )}
      />

      <View style={{ backgroundColor: "#fff7ed", borderRadius: 18, padding: 16, gap: 8 }}>
        <Text style={{ fontSize: 16, fontWeight: "700", color: "#7c2d12" }}>Emergency disclaimer</Text>
        <Text style={{ color: "#7c2d12", lineHeight: 22 }}>
          HeatHelp is not an emergency, medical, or care service. If you need urgent help, call NHS 111, 999, or the
          appropriate emergency service.
        </Text>
      </View>

      {errors.root?.message ? (
        <View style={{ backgroundColor: "#fef2f2", borderRadius: 18, padding: 16 }}>
          <Text style={{ color: "#b91c1c" }}>{errors.root.message}</Text>
        </View>
      ) : null}

      <Text
        onPress={handleSubmit(onSubmit)}
        style={{
          textAlign: "center",
          paddingVertical: 14,
          borderRadius: 999,
          backgroundColor: isSubmitting ? "#fdba74" : "#c2410c",
          color: "#ffffff",
          fontWeight: "800",
          fontSize: 16
        }}
      >
        {isSubmitting ? "Submitting..." : "Submit request"}
      </Text>
    </ScrollView>
  );
}
