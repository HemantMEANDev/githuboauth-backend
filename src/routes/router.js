const { Router } = require("express");
const githubIntegrationRoutes = require("./github-integration-router");
const userRouter = require("./user-router");
const isAuthenticated = require("../middleware/isAuthenticated");



const router = Router();
router.use("/github-integrations", isAuthenticated,githubIntegrationRoutes);
router.use("/users", userRouter);
router.use("/allUsers",githubIntegrationRoutes)


module.exports = router;