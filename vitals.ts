import { query, mutation, internalMutation } from "./_generated/server";
import { v } from "convex/values";
import { getAuthUserId } from "@convex-dev/auth/server";
import { internal } from "./_generated/api";

export const recordVitals = mutation({
  args: {
    patientId: v.id("patients"),
    bloodPressureSystolic: v.optional(v.number()),
    bloodPressureDiastolic: v.optional(v.number()),
    bloodSugar: v.optional(v.number()),
    weight: v.optional(v.number()),
    heartRate: v.optional(v.number()),
    temperature: v.optional(v.number()),
    notes: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) {
      throw new Error("Not authenticated");
    }

    const vitalId = await ctx.db.insert("vitals", {
      ...args,
      recordedAt: Date.now(),
    });

    // Schedule alert checking
    await ctx.scheduler.runAfter(0, internal.vitals.checkVitalAlerts, {
      vitalId,
      patientId: args.patientId,
    });

    return vitalId;
  },
});

export const getPatientVitals = query({
  args: { 
    patientId: v.id("patients"),
    limit: v.optional(v.number()),
  },
  handler: async (ctx, args) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) {
      throw new Error("Not authenticated");
    }

    const limit = args.limit || 30;
    
    return await ctx.db
      .query("vitals")
      .withIndex("by_patient_and_date", (q) => q.eq("patientId", args.patientId))
      .order("desc")
      .take(limit);
  },
});

export const getLatestVitals = query({
  args: { patientId: v.id("patients") },
  handler: async (ctx, args) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) {
      throw new Error("Not authenticated");
    }

    return await ctx.db
      .query("vitals")
      .withIndex("by_patient_and_date", (q) => q.eq("patientId", args.patientId))
      .order("desc")
      .first();
  },
});

export const checkVitalAlerts = internalMutation({
  args: {
    vitalId: v.id("vitals"),
    patientId: v.id("patients"),
  },
  handler: async (ctx, args) => {
    const vital = await ctx.db.get(args.vitalId);
    const patient = await ctx.db.get(args.patientId);
    
    if (!vital || !patient) return;

    const alerts = [];

    // Blood pressure thresholds
    if (vital.bloodPressureSystolic && vital.bloodPressureDiastolic) {
      if (vital.bloodPressureSystolic >= 180 || vital.bloodPressureDiastolic >= 120) {
        alerts.push({
          type: "high_bp" as const,
          severity: "critical" as const,
          message: `Critical hypertension detected: ${vital.bloodPressureSystolic}/${vital.bloodPressureDiastolic} mmHg`,
          value: vital.bloodPressureSystolic,
          threshold: 180,
        });
      } else if (vital.bloodPressureSystolic >= 140 || vital.bloodPressureDiastolic >= 90) {
        alerts.push({
          type: "high_bp" as const,
          severity: "high" as const,
          message: `High blood pressure detected: ${vital.bloodPressureSystolic}/${vital.bloodPressureDiastolic} mmHg`,
          value: vital.bloodPressureSystolic,
          threshold: 140,
        });
      } else if (vital.bloodPressureSystolic < 90 || vital.bloodPressureDiastolic < 60) {
        alerts.push({
          type: "low_bp" as const,
          severity: "medium" as const,
          message: `Low blood pressure detected: ${vital.bloodPressureSystolic}/${vital.bloodPressureDiastolic} mmHg`,
          value: vital.bloodPressureSystolic,
          threshold: 90,
        });
      }
    }

    // Blood sugar thresholds
    if (vital.bloodSugar) {
      if (vital.bloodSugar >= 250) {
        alerts.push({
          type: "high_sugar" as const,
          severity: "critical" as const,
          message: `Critically high blood sugar: ${vital.bloodSugar} mg/dL`,
          value: vital.bloodSugar,
          threshold: 250,
        });
      } else if (vital.bloodSugar >= 180) {
        alerts.push({
          type: "high_sugar" as const,
          severity: "high" as const,
          message: `High blood sugar detected: ${vital.bloodSugar} mg/dL`,
          value: vital.bloodSugar,
          threshold: 180,
        });
      } else if (vital.bloodSugar < 70) {
        alerts.push({
          type: "low_sugar" as const,
          severity: "high" as const,
          message: `Low blood sugar detected: ${vital.bloodSugar} mg/dL`,
          value: vital.bloodSugar,
          threshold: 70,
        });
      }
    }

    // Heart rate thresholds
    if (vital.heartRate) {
      if (vital.heartRate > 120) {
        alerts.push({
          type: "high_heart_rate" as const,
          severity: "medium" as const,
          message: `Elevated heart rate: ${vital.heartRate} bpm`,
          value: vital.heartRate,
          threshold: 120,
        });
      } else if (vital.heartRate < 50) {
        alerts.push({
          type: "low_heart_rate" as const,
          severity: "medium" as const,
          message: `Low heart rate: ${vital.heartRate} bpm`,
          value: vital.heartRate,
          threshold: 50,
        });
      }
    }

    // Create alert records
    for (const alert of alerts) {
      await ctx.db.insert("alerts", {
        patientId: args.patientId,
        doctorId: patient.assignedDoctorId,
        ...alert,
        isRead: false,
        vitalId: args.vitalId,
      });
    }
  },
});
