import mongoose from "mongoose";

const skillItemSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    level: { type: Number, required: true, min: 0, max: 100 },
    tag: { type: String, trim: true, default: "" },
    ingredients: { type: [String], default: [] },
  },
  { _id: false }
);

const skillSchema = new mongoose.Schema(
  {
    category: {
      type: String,
      required: true,
      trim: true,
      unique: true,
    },
    accent: {
      type: String,
      default: "cyan",
    },
    description: {
      type: String,
      trim: true,
      default: "",
    },
    items: {
      type: [skillItemSchema],
      default: [],
    },
    order: {
      type: Number,
      default: 0,
    },
  },
  { timestamps: true }
);

export default mongoose.model("Skill", skillSchema);
