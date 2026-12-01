/* Recibe la consulta del formulario y la manda a nuvora.make@gmail.com con el diseño de Nuvora.
   Envía con Resend (variable de entorno RESEND_API_KEY). Sin la variable responde 501 y la web usa Web3Forms. */
const TO = 'nuvora.make@gmail.com';
const FROM = process.env.MAIL_FROM || 'Nuvora Web <onboarding@resend.dev>';
const SITE = 'https://nuvora-sitio.vercel.app';

const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const clip = (s, n) => String(s == null ? '' : s).trim().slice(0, n);

/* número argentino para wa.me: 549 + área + número */
const waNumber = raw => {
  let d = String(raw || '').replace(/\D/g, '').replace(/^00/, '');
  if (d.startsWith('54')) d = d.startsWith('549') ? d : '549' + d.slice(2);
  else d = '549' + d.replace(/^0/, '');
  /* sin el 15 del celular: área + número son 10 dígitos */
  let n = d.slice(3);
  if (n.length === 12) for (const i of [2, 3, 4]) if (n.substr(i, 2) === '15') { n = n.slice(0, i) + n.slice(i + 2); break; }
  return '549' + n;
};

function buildEmail(f) {
  const name = f.Nombre, first = name.split(/\s+/)[0];
  const when = new Date().toLocaleString('es-AR', { timeZone: 'America/Argentina/Buenos_Aires', weekday: 'long', day: 'numeric', month: 'long', hour: '2-digit', minute: '2-digit', hour12: false });
  const waText = `Hola ${first}! Te escribo de Nuvora por la consulta que dejaste en la web${f.Negocio ? ' sobre ' + f.Negocio : ''}.`;
  const wa = `https://wa.me/${waNumber(f.WhatsApp)}?text=${encodeURIComponent(waText)}`;
  const chips = (f['Le interesa'] || '').split(',').map(s => s.trim()).filter(Boolean);
  const font = "'Outfit','Segoe UI',Helvetica,Arial,sans-serif";
  const row = (label, value) => value ? `
          <tr><td style="padding:14px 0;border-top:1px solid #ECEDF5;font:600 11px/1.4 ${font};letter-spacing:.12em;text-transform:uppercase;color:#8A8DB0;width:120px;vertical-align:top">${label}</td>
          <td style="padding:14px 0;border-top:1px solid #ECEDF5;font:500 15px/1.5 ${font};color:#141628;vertical-align:top">${value}</td></tr>` : '';
  const chipHtml = chips.map(c => `<span style="display:inline-block;margin:0 6px 6px 0;padding:5px 12px;border-radius:999px;background:#E9FBF7;border:1px solid #B5EFE2;color:#0B6E62;font:600 13px/1.3 ${font}">${esc(c)}</span>`).join('');
  const bar = ['#7375A5', '#21A3A3', '#13CBB5', '#6CF3D5'].map(c => `<td style="height:4px;background:${c};font-size:0;line-height:0">&nbsp;</td>`).join('');

  const html = `<!doctype html>
<html lang="es"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="color-scheme" content="light only"><title>Nueva consulta de ${esc(name)}</title></head>
<body style="margin:0;padding:0;background:#EEF0F7">
<div style="display:none;max-height:0;overflow:hidden">${esc(f.Necesita)} · WhatsApp ${esc(f.WhatsApp)}${f.Negocio ? ' · ' + esc(f.Negocio) : ''}</div>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#EEF0F7"><tr><td align="center" style="padding:28px 12px">
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:600px;border-radius:20px;overflow:hidden;background:#FFFFFF;box-shadow:0 10px 40px rgba(20,22,40,.10)">
    <tr><td style="background:#0A0B19;padding:22px 28px">
      <table role="presentation" width="100%" cellpadding="0" cellspacing="0"><tr>
        <td style="vertical-align:middle"><a href="${SITE}" style="text-decoration:none"><img src="${SITE}/img/nuvora-icono-128.png" width="40" height="40" alt="Nuvora" style="display:inline-block;vertical-align:middle;border:0;border-radius:10px"><span style="display:inline-block;vertical-align:middle;margin-left:12px;font:700 22px/1 ${font};letter-spacing:-.02em;color:#FFFFFF">nuvora</span></a></td>
        <td align="right" style="vertical-align:middle"><span style="display:inline-block;padding:7px 14px;border-radius:999px;background:#13CBB5;color:#06201C;font:700 12px/1 ${font};letter-spacing:.04em">NUEVA CONSULTA</span></td>
      </tr></table>
    </td></tr>
    <tr><td style="padding:0"><table role="presentation" width="100%" cellpadding="0" cellspacing="0"><tr>${bar}</tr></table></td></tr>
    <tr><td style="padding:32px 28px 8px">
      <p style="margin:0 0 6px;font:600 12px/1.4 ${font};letter-spacing:.14em;text-transform:uppercase;color:#21A3A3">${esc(f.Necesita)}</p>
      <h1 style="margin:0;font:700 28px/1.2 ${font};letter-spacing:-.02em;color:#141628">${esc(name)} te dejó una consulta</h1>
      <p style="margin:10px 0 0;font:400 14px/1.5 ${font};color:#6B6E8F">Llegó desde la web el ${esc(when)}.</p>
    </td></tr>
    ${f.Mensaje ? `<tr><td style="padding:20px 28px 0">
      <div style="border-left:4px solid #13CBB5;background:#F5F6FB;border-radius:0 14px 14px 0;padding:16px 18px;font:400 16px/1.6 ${font};color:#141628">“${esc(f.Mensaje).replace(/\n/g, '<br>')}”</div>
    </td></tr>` : ''}
    <tr><td style="padding:24px 28px 4px">
      <table role="presentation" width="100%" cellpadding="0" cellspacing="0">
          ${row('WhatsApp', `<a href="${wa}" style="color:#141628;text-decoration:none;font-weight:700">${esc(f.WhatsApp)}</a>`)}
          ${row('Negocio', esc(f.Negocio))}
          ${row('Ciudad', esc(f.Ciudad))}
          ${row('Le interesa', chipHtml)}
      </table>
    </td></tr>
    <tr><td align="center" style="padding:22px 28px 34px">
      <a href="${wa}" style="display:inline-block;padding:15px 30px;border-radius:999px;background:#25D366;color:#FFFFFF;text-decoration:none;font:700 16px/1 ${font}">Responder por WhatsApp</a>
      <p style="margin:12px 0 0;font:400 12px/1.5 ${font};color:#8A8DB0">Abre el chat con ${esc(first)} y un saludo ya escrito.</p>
    </td></tr>
    <tr><td style="background:#0A0B19;padding:18px 28px;font:400 12px/1.6 ${font};color:#A7AAD3">
      Nuvora · Estudio digital · Santa Fe, Argentina<br><a href="${SITE}" style="color:#6CF3D5;text-decoration:none">nuvora-sitio.vercel.app</a>
    </td></tr>
  </table>
</td></tr></table>
</body></html>`;

  const text = [`Nueva consulta de ${name}`, f.Necesita, '', f.Mensaje ? `"${f.Mensaje}"\n` : null, `WhatsApp: ${f.WhatsApp}`, f.Negocio ? `Negocio: ${f.Negocio}` : null, f.Ciudad ? `Ciudad: ${f.Ciudad}` : null, chips.length ? `Le interesa: ${chips.join(', ')}` : null, '', `Responder por WhatsApp: ${wa}`, `Recibida el ${when}`].filter(v => v !== null).join('\n');
  return { subject: `Nueva consulta: ${name}${f.Negocio ? ' · ' + f.Negocio : ''}`, html, text };
}

async function handler(req, res) {
  if (req.method !== 'POST') { res.setHeader('Allow', 'POST'); return res.status(405).json({ success: false }); }
  const key = process.env.RESEND_API_KEY;
  if (!key) return res.status(501).json({ success: false, message: 'Mail no configurado' });
  let b = req.body || {};
  if (typeof b === 'string') { try { b = JSON.parse(b); } catch (e) { b = {}; } }
  if (b.botcheck || b._honey) return res.status(200).json({ success: true }); /* bot: se descarta sin avisar */
  const f = {
    Nombre: clip(b.Nombre, 80), WhatsApp: clip(b.WhatsApp, 40), Negocio: clip(b.Negocio, 120).replace(/^-$/, ''), Ciudad: clip(b.Ciudad, 80).replace(/^-$/, ''),
    Necesita: clip(b.Necesita, 80) || 'Consulta', 'Le interesa': clip(b['Le interesa'], 300).replace(/^-$/, ''), Mensaje: clip(b.Mensaje, 1000).replace(/^-$/, '')
  };
  if (!f.Nombre || f.WhatsApp.replace(/\D/g, '').length < 8) return res.status(400).json({ success: false, message: 'Faltan datos' });
  const m = buildEmail(f);
  try {
    const r = await fetch('https://api.resend.com/emails', {
      method: 'POST', headers: { Authorization: `Bearer ${key}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({ from: FROM, to: [TO], subject: m.subject, html: m.html, text: m.text })
    });
    if (!r.ok) { console.error('resend', r.status, await r.text().catch(() => '')); return res.status(502).json({ success: false }); }
    return res.status(200).json({ success: true });
  } catch (e) { console.error('resend', e); return res.status(502).json({ success: false }); }
}

module.exports = handler;
module.exports.buildEmail = buildEmail;
