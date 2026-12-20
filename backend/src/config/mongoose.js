import mongoose from 'mongoose';

/** The longest a single read query may run on the server before MongoDB stops it. */
export const QUERY_TIMEOUT_MS = 10_000;

/** Connection options: give up finding a server after 10 s, drop a socket that stays silent for 30 s. */
export const CONNECTION_OPTIONS = {
  serverSelectionTimeoutMS: 10_000,
  socketTimeoutMS: 30_000,
};

const QUERY_OPS = ['find', 'findOne', 'countDocuments', 'distinct', 'findOneAndUpdate', 'findOneAndDelete'];

mongoose.set('strictQuery', true);

// Global plugin: every query and aggregation gets a server-side time limit unless it sets its own.
// Registered before any model is compiled (models/index.js imports this file first).
mongoose.plugin((schema) => {
  schema.pre(QUERY_OPS, function addQueryTimeout() {
    if (this.getOptions().maxTimeMS == null) this.maxTimeMS(QUERY_TIMEOUT_MS);
  });
  schema.pre('aggregate', function addAggregateTimeout() {
    if (this.options.maxTimeMS == null) this.option({ maxTimeMS: QUERY_TIMEOUT_MS });
  });
});

export default mongoose;
