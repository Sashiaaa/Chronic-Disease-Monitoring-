import { query, mutation } from "./_generated/server";
import { v } from "convex/values";
import { getAuthUserId } from "@convex-dev/auth/server";

export const addTreatmentNote = mutation({
  args: {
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
  },
  handler: async (ctx, args) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) {
      throw new Error("Not authenticated");
    }

    return await ctx.db.insert("treatmentNotes", args);
  },
});

export const getPatientNotes = query({
  args: { patientId: v.id("patients") },
  handler: async (ctx, args) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) {
      throw new Error("Not authenticated");
    }

    const notes = await ctx.db
      .query("treatmentNotes")
      .withIndex("by_patient", (q) => q.eq("patientId", args.patientId))
      .order("desc")
      .collect();

    // Get doctor info for each note
    const notesWithDoctors = await Promise.all(
      notes.map(async (note) => {
        const doctor = await ctx.db.get(note.doctorId);
        return {
          ...note,
          doctorName: doctor?.name || "Unknown",
        };
      })
    );

    return notesWithDoctors;
  },
});
