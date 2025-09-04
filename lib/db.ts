import mongoose from "mongoose";

const MONGO_URI: string = process.env.MONGODB_URI || process.env.MONGO_URI || "";

if (!MONGO_URI) {
  throw new Error("❌ MongoDB URI is missing. Define MONGODB_URI in .env.local");
}

declare global {
  // allow global var in dev to prevent multiple connections during HMR
  // eslint-disable-next-line no-var
  var _mongoose: {
    conn: typeof mongoose | null;
    promise: Promise<typeof mongoose> | null;
  } | undefined;
}

let cached = global._mongoose;
if (!cached) {
  cached = global._mongoose = { conn: null, promise: null };
}

export async function connectionDB() {
  if (cached!.conn) return cached!.conn;

  if (!cached!.promise) {
    const opts = {
      bufferCommands: false,
      maxPoolSize: 10,
    };
    cached!.promise = mongoose.connect(MONGO_URI, opts).then((m) => m);
  }

  cached!.conn = await cached!.promise;
  return cached!.conn;
}
