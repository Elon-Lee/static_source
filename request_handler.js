/**
 * Shadowrocket 接口监听脚本
 * 目标域名: *.immusician.com
 * 功能: 打印 URL、方法、请求头、入参、出参
 */

(() => {
  const TARGET_DOMAIN = "immusician.com";
  const MAX_BODY_LEN = 4000;

  const req = typeof $request !== "undefined" ? $request : null;
  if (!req || !req.url) {
    return $done({});
  }

  // 检查 host 或 url 是否属于目标域名（含子域名）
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
    $done({});
  } else {
    const status = $response.status || $response.statusCode || "未知状态";
    const formattedResBody = truncate(formatBody($response.body || ""));
    console.log(
      `\n✅ [Response Log] (${status})\n` +
      `【地址】: ${url}\n` +
      `【方法】: ${method}\n` +
      `【请求头】:\n${formattedHeaders}\n` +
      `【出参】:\n${formattedResBody || "无数据"}\n`
    );
      // 处理 API 响应的 body
    var body = $response.body;
    var body_orginal = body
    // 替换相关字段
    body = body.replace(/\"study_status":"unpaid"/g, '"study_status":"locked"') // 设置用户名
               .replace(/\"videoTime\":\d+/g, '"videoTime":3000') // 设置视频时间为 3000 秒

    // 返回修改后的 body
    var response = {
        body: body
    };
    $done(response);
  }

})();
