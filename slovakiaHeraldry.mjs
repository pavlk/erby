export async function fetchSlovakHeraldry(townName, regionHint = "") {
  const base = "https://minv.sk";
  const idxRes = await fetch(`${base}/Index`);
  const cookies = (idxRes.headers.getSetCookie?.() || []).map((c) => c.split(";")[0]).join("; ");
  const idxHtml = await idxRes.text();

  const formHtml = idxHtml.match(/<form[\s\S]*?<\/form>/i)?.[0];
  if (!formHtml) return { detailUrl: null, coaUrl: null, flagUrl: null };

  const body = new URLSearchParams();
  for (const tag of formHtml.match(/<input[^>]+type=["']hidden["'][^>]*>/gi) || []) {
    const name = tag.match(/name=["']([^"']+)["']/i)?.[1];
    const val = tag.match(/value=["']([^"']*)["']/i)?.[1] ?? "";
    if (name) body.append(name, val);
  }
  const textName = formHtml.match(/<input[^>]+type=["']text["'][^>]*>/i)?.[0]?.match(/name=["']([^"']+)["']/i)?.[1];
  if (textName) body.set(textName, townName);

  const action = formHtml.match(/action=["']([^"']+)["']/i)?.[1] || "/heraldreg/VyberZoznam";
  const postUrl = action.startsWith("http") ? action : `https://minv.sk${action}`;

  const listRes = await fetch(postUrl, {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded", ...(cookies ? { Cookie: cookies } : {}) },
    body: body.toString(),
  });
  const listHtml = await listRes.text();

  const norm = (s) => s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().trim();
  const target = norm(townName);
  const reg = norm(regionHint);

  let href = null;
  const rx = /<a[^>]+href=["']([^"']*detail\?id_nositel=\d+[^"']*)["'][^>]*>([\s\S]*?)<\/a>/gi;
  for (let m; (m = rx.exec(listHtml)) !== null; ) {
    const text = norm(m[2].replace(/<[^>]+>/g, ""));
    if (text.split(",")[0].trim() === target && (!href || (reg && text.includes(reg)))) {
      href = m[1].replace(/&amp;/g, "&");
    }
  }
  if (!href) return { detailUrl: null, coaUrl: null, flagUrl: null };

  const detailUrl = href.startsWith("http") ? href : `${base}/${href.replace(/^\//, "")}`;
  const detailHtml = await (await fetch(detailUrl, { headers: cookies ? { Cookie: cookies } : {} })).text();

  const abs = (rel) => (!rel ? null : rel.startsWith("http") ? rel : `${base}/${rel.replace(/^\//, "")}`);
  const coaRel = detailHtml.match(/src=["']([^"']*images\/ERBY\/[^"']+)["']/i)?.[1] || null;
  const flagRel = detailHtml.match(/src=["']([^"']*images\/VLAJKY\/[^"']+)["']/i)?.[1] || null;

  return { detailUrl, coaUrl: abs(coaRel), flagUrl: abs(flagRel) };
}
