import "jsr:@supabase/functions-js/edge-runtime.d.ts";

const USDA_API_KEY = Deno.env.get('USDA_API_KEY')!;
const BASE_URL = 'https://fdc.nal.usda.gov/api/foods/search';

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type, Authorization, X-Client-Info, Apikey",
};

Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") {
    return new Response(null, {
      status: 200,
      headers: corsHeaders,
    });
  }

  try {
    const url = new URL(req.url);
    const query = url.searchParams.get('query');

    if (!query || !query.trim()) {
      return new Response(
        JSON.stringify({ foods: [], totalHits: 0 }),
        {
          headers: {
            ...corsHeaders,
            'Content-Type': 'application/json',
          },
        }
      );
    }

    const params = new URLSearchParams({
      query: query.trim(),
      pageSize: '20',
      api_key: USDA_API_KEY,
    });

    const res = await fetch(`${BASE_URL}?${params}`);
    if (!res.ok) {
      const err = await res.json().catch(() => ({}));
      return new Response(
        JSON.stringify({ error: err?.error?.message || `USDA API error: ${res.status}` }),
        {
          status: res.status,
          headers: {
            ...corsHeaders,
            'Content-Type': 'application/json',
          },
        }
      );
    }

    const data = await res.json();
    return new Response(
      JSON.stringify(data),
      {
        headers: {
          ...corsHeaders,
          'Content-Type': 'application/json',
        },
      }
    );
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Unknown error';
    return new Response(
      JSON.stringify({ error: message }),
      {
        status: 500,
        headers: {
          ...corsHeaders,
          'Content-Type': 'application/json',
        },
      }
    );
  }
});
