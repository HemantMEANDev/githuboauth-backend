const axios = require("axios");
const GithubIntegrationModel = require("../models/github-integration.model");
const userModel = require("../models/user.model");

class GithubIntegrationsController {
  // GET /api/v1/github-integrations
static async getAllCollections(req, res) {
  try {
    const githubUserId = req.user?.userId;

    if (!githubUserId) {
      return res.status(401).json({
        success: false,
        message: 'User not authenticated'
      });
    }

    const integration = await GithubIntegrationModel.findOne({ githubUserId });

    if (!integration) {
      return res.status(404).json({
        success: false,
        message: 'Integration not found'
      });
    }

    const access_token = integration.accessToken;

    // Basic user info
    const user = {
      login: integration.githubUser?.login,
      avatar_url: integration.githubUser?.avatar_url,
      html_url: integration.githubUser?.html_url
    };

    // Organizations
    const orgRes = await axios.get('https://api.github.com/user/orgs', {
      headers: { Authorization: `Bearer ${access_token}` }
    });
    const organizations = orgRes.data.map((org) => ({
      login: org.login,
      id: org.id
    }));

    // Repositories
    const repoRes = await axios.get('https://api.github.com/user/repos', {
      headers: { Authorization: `Bearer ${access_token}` }
    });
    const repos = repoRes.data;

    // Placeholder arrays for frontend schema compatibility
    const commits = [];
    const pulls = [];
    const issues = [];
    const changelogs = [];
    const users = [];

    // ✅ Respond with flattened object for frontend
    return res.json({
      connectedAt: integration.createdAt,
      user,
      organizations,
      repos,
      commits,
      pulls,
      issues,
      changelogs,
      users
    });
  } catch (err) {
    console.error('Get Integration Error:', err);
    return res.status(500).json({
      success: false,
      message: 'Failed to fetch integration'
    });
  }
}


  // DELETE /api/v1/github-integrations
  static async delete(req, res) {
    try {
      const githubUserId = req.session.githubUserId;
      if (!githubUserId) {
        return res
          .status(401)
          .json({ success: false, message: "User not authenticated" });
      }
      await GithubIntegrationModel.deleteOne({ githubUserId });
      return res.json({ success: true, message: "Integration removed." });
    } catch (err) {
      console.error("Delete Integration Error:", err);
      return res.status(500).send("Failed to delete integration");
    }
  }

  // POST /api/v1/github-integrations/resync
  static async resync(req, res) {
    try {
      const githubUserId = req.session.githubUserId;
      if (!githubUserId) {
        return res
          .status(401)
          .json({ success: false, message: "User not authenticated" });
      }
      const integration = await GithubIntegrationModel.findOne({
        githubUserId,
      });
      if (!integration) {
        return res
          .status(404)
          .json({ success: false, message: "Integration not found" });
      }
      // Re-fetch orgs, repos, etc. from GitHub
      const access_token = integration.accessToken;
      const user = {
        login: integration.githubUser.login,
        avatar_url: integration.githubUser.avatar_url,
        html_url: integration.githubUser.html_url,
      };
      // Organizations
      const orgRes = await axios.get("https://api.github.com/user/orgs", {
        headers: { Authorization: `Bearer ${access_token}` },
      });
      const organizations = orgRes.data.map((org) => ({
        login: org.login,
        id: org.id,
      }));
      // Repos
      const repoRes = await axios.get("https://api.github.com/user/repos", {
        headers: { Authorization: `Bearer ${access_token}` },
      });
      const repos = repoRes.data;
      // Commits, Pulls, Issues, Changelogs, Users (placeholders)
      const commits = [];
      const pulls = [];
      const issues = [];
      const changelogs = [];
      const users = [];
      // Optionally update DB with new data
      await GithubIntegrationModel.findOneAndUpdate(
        { githubUserId },
        {
          githubUser: integration.githubUser,
          accessToken: access_token,
          integrationStatus: "connected",
        }
      );
      res.json({
        success: true,
        message: "Integration re-synced.",
        updatedIntegration: {
          connectedAt: integration.createdAt,
          user,
          organizations,
          repos,
          commits,
          pulls,
          issues,
          changelogs,
          users,
        },
      });
    } catch (err) {
      console.error("Resync Integration Error:", err);
      return res.status(500).send("Failed to re-sync integration");
    }
  }

  // POST /api/v1/github-integrations
  static async post(req, res) {
    try {
      // Identify user from session
      const githubUserId = req.user.userId;
      if (!githubUserId) {
        return res
          .status(401)
          .json({ success: false, message: "User not authenticated" });
      }
      const { githubUser, access_token } = req.body;
      if (!githubUser || !access_token) {
        return res
          .status(400)
          .json({
            success: false,
            message: "Missing githubUser or access_token",
          });
      }
      await GithubIntegrationModel.findOneAndUpdate(
        { githubUserId },
        {
          githubUserId,
          githubUser,
          accessToken: access_token,
          integrationStatus: "connected",
        },
        { upsert: true, new: true }
      );
      return res.json({ success: true });
    } catch (err) {
      console.error("GitHub Integration Save Error:", err);
      return res.status(500).send("Save failed");
    }
  }

  static async getAllUsers(req, res) {
    try {
      const allUsers = await GithubIntegrationModel.find({});
      return res.json({ success: true, allUsers });
    } catch (err) {
      console.error("Delete Integration Error:", err);
      return res.status(500).send("Failed to delete integration");
    }
  }


  static async getOrganizations(req, res) {
    try {
      const githubUserId = req.user.userId;

      const integration = await GithubIntegrationModel.findOne({ githubUserId });
      if (!integration) return res.status(404).json({ message: "Integration not found" });

      const access_token = integration.accessToken;

      const orgRes = await axios.get("https://api.github.com/user/orgs", {
        headers: { Authorization: `Bearer ${access_token}` },
      });

      const organizations = orgRes.data.map((org) => ({
        login: org.login,
        id: org.id,
      }));

      // const OrgModel = GenericModel('github_organizations');
      // await OrgModel.deleteMany({}); // optional: clear before insert
      // await OrgModel.insertMany(organizations, { ordered: false });

      res.json({ organizations });
    } catch (err) {
      console.error("Get Organizations Error >>>>", err.message);
      return res.status(500).send("Failed to fetch organizations");
    }
  }

  static async getRepositories(req, res) {
    try {
      const githubUserId = req.user.userId;

      const integration = await GithubIntegrationModel.findOne({ githubUserId });
      if (!integration) return res.status(404).json({ message: "Integration not found" });

      const access_token = integration.accessToken;

      const repoRes = await axios.get("https://api.github.com/user/repos?per_page=100", {
        headers: { Authorization: `Bearer ${access_token}` },
      });

      // const RepoModel = GenericModel('github_repositories');
      // await RepoModel.deleteMany({});
      // await RepoModel.insertMany(repoRes.data, { ordered: false });

      res.json({ repos: repoRes.data });
    } catch (err) {
      console.error("Get Repositories Error >>>>", err.message);
      return res.status(500).send("Failed to fetch repositories");
    }
  }

  static async getPulls(req, res) {
    try {
      const githubUserId = req.user.userId;
      const { org, repo } = req.params;

      const integration = await GithubIntegrationModel.findOne({ githubUserId });
      if (!integration) return res.status(404).json({ message: "Integration not found" });

      const access_token = integration.accessToken;

      const pullsRes = await axios.get(
        `https://api.github.com/repos/${org}/${repo}/pulls?per_page=100&state=all`,
        { headers: { Authorization: `Bearer ${access_token}` } }
      );

      // const PullModel = GenericModel('github_pulls');
      // await PullModel.insertMany(pullsRes.data, { ordered: false });

      res.json({ pulls: pullsRes.data });
    } catch (err) {
      console.error("Get Pull Requests Error >>>>", err.message);
      return res.status(500).send("Failed to fetch pull requests");
    }
  }

  static async getCommits(req, res) {
    try {
      const githubUserId = req.user.userId;
      const { org, repo } = req.params;

      const integration = await GithubIntegrationModel.findOne({ githubUserId });
      if (!integration) return res.status(404).json({ message: "Integration not found" });

      const access_token = integration.accessToken;

      const commitsRes = await axios.get(
        `https://api.github.com/repos/${org}/${repo}/commits?per_page=100`,
        { headers: { Authorization: `Bearer ${access_token}` } }
      );

      // const CommitModel = GenericModel('github_commits');
      // await CommitModel.insertMany(commitsRes.data, { ordered: false });

      res.json({ commits: commitsRes.data });
    } catch (err) {
      console.error("Get Commits Error >>>>", err.message);
      return res.status(500).send("Failed to fetch commits");
    }
  }

  static async getIssues(req, res) {
    try {
      const githubUserId = req.user.userId;
      const { org, repo } = req.params;

      const integration = await GithubIntegrationModel.findOne({ githubUserId });
      if (!integration) return res.status(404).json({ message: "Integration not found" });

      const access_token = integration.accessToken;

      const issuesRes = await axios.get(
        `https://api.github.com/repos/${org}/${repo}/issues?per_page=100&state=all`,
        { headers: { Authorization: `Bearer ${access_token}` } }
      );

      // const IssueModel = GenericModel('github_issues');
      // await IssueModel.insertMany(issuesRes.data, { ordered: false });

      res.json({ issues: issuesRes.data });
    } catch (err) {
      console.error("Get Issues Error >>>>", err.message);
      return res.status(500).send("Failed to fetch issues");
    }
  }

  static async getIssueChangelog(req, res) {
    try {
      const githubUserId = req.user.userId;
      const { org, repo, issue_number } = req.params;

      const integration = await GithubIntegrationModel.findOne({ githubUserId });
      if (!integration) return res.status(404).json({ message: "Integration not found" });

      const access_token = integration.accessToken;

      const timelineRes = await axios.get(
        `https://api.github.com/repos/${org}/${repo}/issues/${issue_number}/timeline`,
        {
          headers: {
            Authorization: `Bearer ${access_token}`,
            Accept: 'application/vnd.github.mockingbird-preview+json',
          },
        }
      );

      // const TimelineModel = GenericModel('github_changelogs');
      // await TimelineModel.insertMany(timelineRes.data, { ordered: false });

      res.json({ changelog: timelineRes.data });
    } catch (err) {
      console.error("Get Changelog Error >>>>", err.message);
      return res.status(500).send("Failed to fetch changelog");
    }
  }

  static async getOrgUsers(req, res) {
    try {
      const githubUserId = req.user.userId;
      const { org } = req.params;

      const integration = await GithubIntegrationModel.findOne({ githubUserId });
      if (!integration) return res.status(404).json({ message: "Integration not found" });

      const access_token = integration.accessToken;

      const usersRes = await axios.get(`https://api.github.com/orgs/${org}/members`, {
        headers: { Authorization: `Bearer ${access_token}` },
      });

      // const UserModel = GenericModel('github_users');
      // await UserModel.insertMany(usersRes.data, { ordered: false });

      res.json({ users: usersRes.data });
    } catch (err) {
      console.error("Get Org Users Error >>>>", err.message);
      return res.status(500).send("Failed to fetch organization users");
    }
  }



}

module.exports = GithubIntegrationsController;
