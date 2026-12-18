export function getRedirectPath(params: URLSearchParams) {
  const next = params.get("next");
  const isSafe = next && next.startsWith("/") && !next.startsWith("//");
  return isSafe ? next : "/dashboard";
}
