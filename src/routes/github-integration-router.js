const { Router } = require("express");
const GithubIntegrationsController = require("../controllers/github-integrations-controller");

const router = Router();



router.route("/")
  .post(GithubIntegrationsController.post)
  .get(GithubIntegrationsController.getAllCollections)
  .delete(GithubIntegrationsController.delete);

router.post("/resync", GithubIntegrationsController.resync);
router.get('/getAll', GithubIntegrationsController.getAllUsers)
router.get('/collections', GithubIntegrationsController.getAllCollections)
router.get("/organizations", GithubIntegrationsController.getOrganizations);
router.get("/repos", GithubIntegrationsController.getRepositories);
router.get("/orgs/:org/users", GithubIntegrationsController.getOrgUsers);

router.get("/repos/:org/:repo/pulls", GithubIntegrationsController.getPulls);
router.get("/repos/:org/:repo/issues", GithubIntegrationsController.getIssues);
router.get("/repos/:org/:repo/commits", GithubIntegrationsController.getCommits);
router.get("/repos/:org/:repo/issues/:issue_number/changelog", GithubIntegrationsController.getIssueChangelog);


module.exports = router;

