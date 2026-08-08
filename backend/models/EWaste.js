const mongoose = require("mongoose");

const EwasteSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
  itemName: { type: String, required: true },
  category: { type: String, required: true },
  condition: { type: String, required: true },
  weight: { type: Number, required: true },
  quantity: { type: Number, required: true },
  location: { type: String, required: true }, // pickup address
  preferredDate: { type: Date },
  contactPhone: { type: String },
  imageUrl: { type: String },
  status: {
    type: String,
    enum: ["pending", "scheduled", "collected", "rejected"],
    default: "pending",
  },
  statusHistory: [
    {
      status: { type: String },
      timestamp: { type: Date, default: Date.now },
    },
  ],
}, { timestamps: true });

module.exports = mongoose.model("Ewaste", EwasteSchema);
