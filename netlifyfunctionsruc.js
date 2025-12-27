export default async (request) => {
  try {
    const url = new URL(request.url);
    const ruc = (url.searchParams.get("ruc") || "").trim();

    if (!/^\d{11}$/.test(ruc)) {
      return new Response(JSON.stringify({ ok: false, message: "RUC inválido (debe ser 11 dígitos)." }), {
        status: 400,
        headers: { "Content-Type": "application/json" },
      });
    }

    // ✅ Recomendado: usa tu token real en Netlify (Environment variables)
    // Name: APIS_NET_PE_TOKEN
    const token = process.env.APIS_NET_PE_TOKEN || "demo";

    const apiUrl = `https://api.apis.net.pe/v2/sunat/ruc/${ruc}?token=${encodeURIComponent(token)}`;
    const res = await fetch(apiUrl);

    if (!res.ok) {
      return new Response(JSON.stringify({ ok: false, message: `Error consultando SUNAT (HTTP ${res.status}).` }), {
        status: 502,
        headers: { "Content-Type": "application/json" },
      });
    }

    const data = await res.json();
    const razonSocial = data.razonSocial || data.nombre || "";

    return new Response(JSON.stringify({ ok: true, razonSocial, raw: data }), {
      status: 200,
      headers: { "Content-Type": "application/json" },
    });
  } catch (e) {
    return new Response(JSON.stringify({ ok: false, message: "Error interno en la función." }), {
      status: 500,
      headers: { "Content-Type": "application/json" },
    });
  }
};
