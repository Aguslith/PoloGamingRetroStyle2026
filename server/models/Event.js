import mongoose from "mongoose";

const eventSchema = new mongoose.Schema({
  name: { type: String, required: true },
  status: { type: String, enum: ["VIVO", "PRONTO", "OFF"], required: true },
  location: { type: String, required: true },
  date: { type: String, required: true },
});

eventSchema.set("toJSON", {
  virtuals: true,
  versionKey: false,
  transform: function (doc, ret) {
    ret.id = ret._id;
    delete ret._id;
  },
});

export const Event = mongoose.model("Event", eventSchema);
