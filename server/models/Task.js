const mongoose = require("mongoose");

const taskSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: true,
      trim: true
    },

    description: {
      type: String,
      default: ""
    },

    category: {
      type: String,
      enum: ["Study", "Work", "Personal", "Other"],
      default: "Other"
    },

    status: {
      type: String,
      enum: ["Pending", "Completed"],
      default: "Pending"
    },

    dueDate: {
      type: Date
    },

    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true
    }
  },
  {
    timestamps: true
  }
);

module.exports = mongoose.model("Task", taskSchema);