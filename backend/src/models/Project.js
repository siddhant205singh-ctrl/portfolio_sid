import mongoose from "mongoose";

const projectSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, "Project title is required"],
      trim: true,
      maxlength: 120,
    },
    slug: {
      type: String,
      required: true,
      unique: true,
      trim: true,
      lowercase: true,
    },
    tagline: {
      type: String,
      trim: true,
      maxlength: 180,
    },
    description: {
      type: String,
      required: [true, "Project description is required"],
      trim: true,
      maxlength: 1000,
    },
    category: {
      type: String,
      required: [true, "Category is required"],
      enum: ["Full-Stack", "AI / ML", "Real-Time", "Web Apps"],
      default: "Full-Stack",
    },
    techStack: {
      type: [String],
      default: [],
    },
    githubUrl: {
      type: String,
      required: [true, "GitHub URL is required"],
      trim: true,
    },
    liveUrl: {
      type: String,
      trim: true,
      default: "",
    },
    previewTheme: {
      type: String,
      default: "cyan-violet",
    },
    highlights: {
      type: [String],
      default: [],
    },
    featured: {
      type: Boolean,
      default: true,
    },
    order: {
      type: Number,
      default: 0,
    },
  },
  { timestamps: true }
);

export default mongoose.model("Project", projectSchema);
