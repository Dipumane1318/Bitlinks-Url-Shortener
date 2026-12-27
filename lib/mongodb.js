import { MongoClient } from "mongodb";

const uri = process.env.MONGO_URI;
if (!uri) {
  throw new Error("Please add your Mongo URI to .env.local");
}

let client;
let clientPromise;

if (process.env.NODE_ENV === "development") {
  // Reuse client when hot-reloading in dev
  if (!global._mongoClientPromise) {
    client = new MongoClient(uri);  // No options required in new driver
    global._mongoClientPromise = client.connect();
  }
  clientPromise = global._mongoClientPromise;
} else {
  client = new MongoClient(uri); // No options
  clientPromise = client.connect();
}

export default clientPromise;
