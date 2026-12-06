/**
 * Shadowrocket 接口监听与全文字符串替换脚本
 * 目标域名: *.immusician.com
 */

(() => {
  const TARGET_DOMAIN = "immusician.com";
  const MAX_BODY_LEN = 4000;

  const req = typeof $request !== "undefined" ? $request : null;
  if (!req || !req.url) {
    return $done({});
  }

  let matched = false;
  try {
    const parsed = new URL(req.url);
    matched =
      parsed.hostname === TARGET_DOMAIN ||
      parsed.hostname.endsWith("." + TARGET_DOMAIN);
  } catch (e) {
    matched = req.url.includes(TARGET_DOMAIN);
  }

  if (!matched) {
    return $done({});
  }

  const truncate = (text, limit = MAX_BODY_LEN) => {
    if (text === undefined || text === null) return "";
    const str = typeof text === "string" ? text : JSON.stringify(text);
    if (str.length <= limit) return str;
    return `${str.slice(0, limit)}\n...(已截断，总长度 ${str.length} 字符)`;
  };

  const formatBody = (raw) => {
    if (!raw || typeof raw !== "string") return raw || "";
    const trimmed = raw.trim();
    if (!trimmed) return "";
    try {
      return JSON.stringify(JSON.parse(trimmed), null, 2);
    } catch (e) {
      return raw;
    }
  };

  const headers = req.headers || {};
  const formattedHeaders = truncate(JSON.stringify(headers, null, 2), 6000);
  const method = req.method || "GET";
  const url = req.url;

  const hasResponse = typeof $response !== "undefined" && $response !== null;

  if (!hasResponse) {
    const formattedReqBody = truncate(formatBody(req.body || ""));
    console.log(
      `\n🔔 [Request Log]\n` +
      `【地址】: ${url}\n` +
      `【方法】: ${method}\n` +
      `【请求头】:\n${formattedHeaders}\n` +
      `【入参】:\n${formattedReqBody || "无入参"}\n`
    );
    return $done({});
  }

  const status = $response.status || $response.statusCode || "未知状态";
  const rawBody = typeof $response.body === "string" ? $response.body : "";
  const formattedResBody = truncate(formatBody(rawBody));

  console.log(
    `\n✅ [Response Log] (${status})\n` +
    `【地址】: ${url}\n` +
    `【方法】: ${method}\n` +
    `【请求头】:\n${formattedHeaders}\n` +
    `【出参】:\n${formattedResBody || "无数据"}\n`
  );

  // 全文字符串替换：同时兼容无空格与有空格的 JSON 键值对
  let modifiedBody = rawBody;
  if (modifiedBody) {
    modifiedBody = modifiedBody.replace(/"study_status"\s*:\s*"unpaid"/g, '"study_status":"locked"');
    modifiedBody = modifiedBody.replace(/"is_next_lesson_purchased"\s*:\s*\d/g, '"is_next_lesson_purchased":1');
  }

  console.log(
    `🔧 [String Replace] 是否发生替换: ${modifiedBody !== rawBody}\n` +
    `替换后摘要:\n${truncate(formatBody(modifiedBody))}`
  );

  return $done({ body: modifiedBody });
})();
