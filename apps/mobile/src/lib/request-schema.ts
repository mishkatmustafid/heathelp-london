import { z } from "zod";

export const mobileRequestSchema = z.object({
  customerName: z.string().trim().min(2, "Name is required."),
  customerPhone: z.string().trim().min(7, "Phone number is required."),
  postcode: z.string().trim().min(2, "Postcode is required."),
  requestType: z.string().trim().min(3, "Request type is required."),
  pickupLocation: z.string().trim().min(3, "Pickup location is required."),
  dropoffLocation: z.string().trim().min(3, "Drop-off location is required."),
  itemList: z.string().trim().min(3, "Item list is required."),
  preferredTimeWindow: z.string().trim().min(2, "Preferred time window is required."),
  customerNotes: z.string().trim().max(400),
  confirmSafety: z.boolean().refine((value) => value, {
    message: "You must confirm the safety rules before submitting."
  })
});

export type MobileRequestFormValues = z.infer<typeof mobileRequestSchema>;
