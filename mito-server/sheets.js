const utf = new TextEncoder();
export async function transmit(config, rows) {
  const key = await crypto.subtle.importKey(
    'raw',
    utf.encode(config.secret),
    { name: 'HMAC', hash: 'SHA-256' },
    false,
    ['sign'],
  );
  const sign = async (data) =>
    Array.from(new Uint8Array(await crypto.subtle.sign('HMAC', key, utf.encode(data))), (v) =>
      v.toString(16).padStart(2, '0'),
    ).join('');
  async function send(payload) {
    const nonce = crypto.randomUUID(),
      id = config.target;
    const data = JSON.stringify({ ...payload, id, at: Date.now(), nonce });
    const body = JSON.stringify({ data, mac: await sign(data) });
    let resp = await fetch(config.url, {
      method: 'POST',
      body,
      headers: { 'Content-Type': 'application/json' },
      redirect: 'manual',
    });
    if ([302, 303].includes(resp.status)) {
      const url = new URL(resp.headers.get('Location'));
      if (url.origin !== 'https://script.googleusercontent.com') throw Error('redirect');
      resp = await fetch(url, { redirect: 'error' });
    }
    if (!resp.ok || (await resp.json()).proof !== (await sign(nonce + '|' + id))) throw Error('sync');
  }
  await send({ probe: true });
  await send(rows);
}
