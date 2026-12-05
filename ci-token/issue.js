const fs = require("node:fs");

async function issue() {
  const endpoint = "https://wfa.codle.io/github/ci-token";
  const oidcUrl = new URL(process.env.ACTIONS_ID_TOKEN_REQUEST_URL);
  oidcUrl.searchParams.set("audience", endpoint);
  const identity = await fetch(oidcUrl, {
    headers: { Authorization: "Bearer " + process.env.ACTIONS_ID_TOKEN_REQUEST_TOKEN },
    redirect: "error",
    signal: AbortSignal.timeout(15000),
  });
  if (!identity.ok) throw new Error("GitHub OIDC request failed (" + identity.status + ")");
  const response = await fetch(endpoint, {
    method: "POST",
    headers: {
      Authorization: "Bearer " + (await identity.json()).value,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ repository: process.env.INPUT_REPOSITORY }),
    redirect: "error",
    signal: AbortSignal.timeout(25000),
  });
  if (!response.ok) throw new Error("CI token request failed (" + response.status + ")");
  const { token } = await response.json();
  if (typeof token !== "string" || !token || /[\r\n]/.test(token)) {
    throw new Error("Invalid installation token");
  }
  console.log("::add-mask::" + token);
  fs.appendFileSync(process.env.GITHUB_STATE, "token=" + token + "\n");
  fs.appendFileSync(process.env.GITHUB_OUTPUT, "token=" + token + "\napp-slug=team-monolith-deploy\n");
}

issue().catch(error => {
  console.error(error.message);
  process.exitCode = 1;
});

