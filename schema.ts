import { defineSchema, defineTable } from "convex/server";
import { v } from "convex/values";
import { authTables } from "@convex-dev/auth/server";

const applicationTables = {
  doctors: defineTable({
    name: v.string(),
    email: v.string(),
    phone: v.string(),
    specialization: v.string(),
    licenseNumber: v.string(),
    userId: v.id("users"),
  }).index("by_user", ["userId"]),

  patients: defineTable({
    name: v.string(),
    age: v.number(),
    gender: v.union(v.literal("male"), v.literal("female"), v.literal("other")),
    email: v.string(),
    phone: v.string(),
    chronicCondition: v.string(),
    assignedDoctorId: v.id("doctors"),
    emergencyContact: v.string(),
    medicalHistory: v.optional(v.string()),
    userId: v.optional(v.id("users")),
  })
    .index("by_doctor", ["assignedDoctorId"])
    .index("by_user", ["userId"]),

  vitals: defineTable({
    patientId: v.id("patients"),
    bloodPressureSystolic: v.optional(v.number()),
    bloodPressureDiastolic: v.optional(v.number()),
    bloodSugar: v.optional(v.number()),
    weight: v.optional(v.number()),
    heartRate: v.optional(v.number()),
    temperature: v.optional(v.number()),
    notes: v.optional(v.string()),
    recordedAt: v.number(),
  })
    .index("by_patient", ["patientId"])
    .index("by_patient_and_date", ["patientId", "recordedAt"]),

  alerts: defineTable({
    patientId: v.id("patients"),
    doctorId: v.id("doctors"),
    type: v.union(
      v.literal("high_bp"),
      v.literal("low_bp"),
      v.literal("high_sugar"),
      v.literal("low_sugar"),
      v.literal("weight_gain"),
      v.literal("weight_loss"),
      v.literal("high_heart_rate"),
      v.literal("low_heart_rate")
    ),
    severity: v.union(v.literal("low"), v.literal("medium"), v.literal("high"), v.literal("critical")),
    message: v.string(),
    value: v.number(),
    threshold: v.number(),
    isRead: v.boolean(),
    vitalId: v.id("vitals"),
  })
    .index("by_doctor", ["doctorId"])
    .index("by_patient", ["patientId"])
    .index("by_unread", ["isRead"]),

  treatmentNotes: defineTable({
    patientId: v.id("patients"),
    doctorId: v.id("doctors"),
    note: v.string(),
    category: v.union(
      v.literal("diagnosis"),
      v.literal("treatment"),
      v.literal("medication"),
      v.literal("followup"),
      v.literal("general")
    ),
  })
    .index("by_patient", ["patientId"])
    .index("by_doctor", ["doctorId"]),
};

export default defineSchema({
  ...authTables,
  ...applicationTables,
});
