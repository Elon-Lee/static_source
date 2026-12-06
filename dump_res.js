(() => {
  const MAX_LEN = 2000;
  const req = typeof $request !== "undefined" ? $request : null;
  const res = typeof $response !== "undefined" ? $response : null;
  if (!res) return $done({});

  const truncate = (str, limit = MAX_LEN) => {
    if (typeof str !== "string") return "";
    return str.length > limit ? `${str.slice(0, limit)}...(truncated, total ${str.length})` : str;
  };

  const status = res.status || res.statusCode || 0;
  const rawBody = typeof res.body === "string" ? res.body : "";

  const logPayload = {
    type: "RESPONSE",
    method: req ? req.method : "",
    url: req ? req.url : "",
    status,
    headers: res.headers || {},
    body: truncate(rawBody)
  };

  console.log("[DUMP_RES] " + JSON.stringify(logPayload));
  $done({});
})();
