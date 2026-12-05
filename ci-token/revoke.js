async function revoke() {
  const token = process.env.STATE_token;
  if (!token) return;
  const response = await fetch("https://api.github.com/installation/token", {
    method: "DELETE",
    headers: { Authorization: "Bearer " + token },
    redirect: "error",
    signal: AbortSignal.timeout(10000),
  });
  if (!response.ok && response.status !== 401) {
    throw new Error("CI token revocation failed (" + response.status + ")");
  }
}

revoke().catch(error => {
  console.error(error.message);
  process.exitCode = 1;
});

