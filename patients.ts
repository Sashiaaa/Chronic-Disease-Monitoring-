import { query, mutation } from "./_generated/server";
import { v } from "convex/values";
import { getAuthUserId } from "@convex-dev/auth/server";

export const createPatient = mutation({
  args: {
    name: v.string(),
    age: v.number(),
    gender: v.union(v.literal("male"), v.literal("female"), v.literal("other")),
    email: v.string(),
    phone: v.string(),
    chronicCondition: v.string(),
    assignedDoctorId: v.id("doctors"),
    emergencyContact: v.string(),
    medicalHistory: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) {
      throw new Error("Not authenticated");
    }

    return await ctx.db.insert("patients", args);
  },
});

export const getAllPatients = query({
  args: {},
  handler: async (ctx) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) {
      throw new Error("Not authenticated");
    }

    const patients = await ctx.db.query("patients").collect();
    
    // Get doctor info for each patient
    const patientsWithDoctors = await Promise.all(
      patients.map(async (patient) => {
        const doctor = await ctx.db.get(patient.assignedDoctorId);
        return {
          ...patient,
          doctorName: doctor?.name || "Unknown",
        };
      })
    );

    return patientsWithDoctors;
  },
});

export const getPatientsByDoctor = query({
  args: { doctorId: v.id("doctors") },
  handler: async (ctx, args) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) {
      throw new Error("Not authenticated");
    }

    return await ctx.db
      .query("patients")
      .withIndex("by_doctor", (q) => q.eq("assignedDoctorId", args.doctorId))
      .collect();
  },
});

export const getCurrentPatient = query({
  args: {},
  handler: async (ctx) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) {
      return null;
    }

    return await ctx.db
      .query("patients")
      .withIndex("by_user", (q) => q.eq("userId", userId))
      .unique();
  },
});

export const getPatientById = query({
  args: { patientId: v.id("patients") },
  handler: async (ctx, args) => {
    return await ctx.db.get(args.patientId);
  },
});

export const linkPatientToUser = mutation({
  args: { patientId: v.id("patients") },
  handler: async (ctx, args) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) {
      throw new Error("Not authenticated");
    }

    await ctx.db.patch(args.patientId, { userId });
  },
});
