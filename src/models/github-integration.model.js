const mongoose = require("mongoose");

const { Schema } = mongoose;

const modelSchema = new Schema(
  {
    githubUserId: {
    type: mongoose.Schema.Types.ObjectId,
    required: true,
    unique: true,
  },
    githubUser: {
      type: Object,
      required: true,
    },
    accessToken: {
      type: String,
      required: true,
    },
    integrationStatus: {
      type: String,
      enum: ['connected', 'disconnected'],
      default: 'connected',
    },
  },
  { timestamps: true }
);
const GithubIntegrationModel = mongoose.model("github-integration", modelSchema);
module.exports = GithubIntegrationModel;
