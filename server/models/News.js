import mongoose from "mongoose";

const newsSchema = new mongoose.Schema({
  title: { type: String, required: true },
  tag: { type: String, required: true },
  date: { type: String, required: true },
  content: { type: String, required: true },
  imageUrl: String,
  sourceUrl: String,
});

newsSchema.set("toJSON", {
  virtuals: true,
  versionKey: false,
  transform: function (doc, ret) {
    ret.id = ret._id;
    delete ret._id;
  },
});

export const News = mongoose.model("News", newsSchema);
