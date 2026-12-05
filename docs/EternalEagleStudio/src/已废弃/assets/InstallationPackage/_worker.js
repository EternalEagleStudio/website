export default {
  async fetch(request, env, ctx) {
    const url = new URL(request.url);
    const targetUrl = url.searchParams.get('url');

    if (!targetUrl) {
      return new Response('Missing "url" parameter', { status: 400 });
    }

    let targetUrlObj;
    try {
      targetUrlObj = new URL(targetUrl);
    } catch {
      return new Response('Invalid target URL', { status: 400 });
    }

    const allowedHosts = ['gitee.com', 'www.gitee.com'];
    if (!allowedHosts.some(h => targetUrlObj.hostname === h || targetUrlObj.hostname.endsWith('.' + h))) {
      return new Response('Domain not allowed', { status: 403 });
    }

    const giteeResponse = await fetch(targetUrl, {
      redirect: 'follow',
      headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36',
        'Accept': '*/*',
      },
    });

    if (!giteeResponse.ok) {
      return new Response(`Gitee responded with ${giteeResponse.status}`, {
        status: giteeResponse.status,
      });
    }

    const newHeaders = new Headers(giteeResponse.headers);
    newHeaders.delete('content-disposition');
    newHeaders.delete('content-encoding');

    // ★ 核心修复：动态获取原文件名和后缀
    let filename = 'download';
    try {
      // 尝试从 URL 路径中提取真实文件名
      const pathParts = targetUrlObj.pathname.split('/');
      const rawName = pathParts[pathParts.length - 1];
      if (rawName) filename = decodeURIComponent(rawName);
    } catch {}

    // 兜底：如果没拿到文件名，根据 URL 判断
    if (!filename || filename === 'download') {
      if (targetUrl.includes('.apk')) filename = 'app.apk';
      else if (targetUrl.includes('.jar')) filename = 'archive.jar';
      else filename = 'download.zip';
    }

    // ★ 根据后缀动态设置 MIME 类型
    let contentType = 'application/octet-stream'; // 默认通用二进制
    if (filename.endsWith('.apk')) {
      contentType = 'application/vnd.android.package-archive';
    } else if (filename.endsWith('.jar')) {
      contentType = 'application/java-archive';
    } else if (filename.endsWith('.zip')) {
      contentType = 'application/zip';
    }

    newHeaders.set('Content-Type', contentType);
    newHeaders.set('Content-Disposition', `attachment; filename="${filename}"`);
    newHeaders.set('Cache-Control', 'no-cache');

    return new Response(giteeResponse.body, {
      status: 200,
      headers: newHeaders,
    });
  },
};
