(() => {
  const MAX_LEN = 2000;
  const req = typeof $request !== "undefined" ? $request : null;
  if (!req) return $done({});

  const truncate = (str, limit = MAX_LEN) => {
    if (typeof str !== "string") return "";
    return str.length > limit ? `${str.slice(0, limit)}...(truncated, total ${str.length})` : str;
  };

  let urlObj = null;
  try {
    urlObj = new URL(req.url);
  } catch (e) {}

  const queryParams = {};
  if (urlObj) {
    urlObj.searchParams.forEach((v, k) => {
      queryParams[k] = v;
    });
  }

  const logPayload = {
    type: "REQUEST",
    method: req.method,
    url: req.url,
    host: urlObj ? urlObj.host : "",
    path: urlObj ? urlObj.pathname : "",
    query: queryParams,
    headers: req.headers || {},
    body: truncate(req.body || "")
  };

  console.log("[DUMP_REQ] " + JSON.stringify(logPayload));
  $done({});
})();
