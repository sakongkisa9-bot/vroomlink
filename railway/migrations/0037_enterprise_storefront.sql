begin;

alter table public.dealers
  add column hero_tagline text,
  add column about_story text,
  add column instagram_url text,
  add column tiktok_url text,
  add column testimonials_json jsonb not null default '[
    {
      "name": "Peter Kamau",
      "location": "Nairobi",
      "quote": "The team made my first car purchase easy and transparent. I knew every detail before I collected the car."
    },
    {
      "name": "Wanjiku Njeri",
      "location": "Kiambu",
      "quote": "Great communication, fair pricing, and a smooth NTSA transfer. I would recommend this yard to family."
    },
    {
      "name": "Brian Otieno",
      "location": "Mombasa",
      "quote": "They answered every question, arranged a test drive, and helped me understand my finance options."
    }
  ]'::jsonb,
  add column faqs_json jsonb not null default '[
    {
      "question": "Can I apply for asset finance?",
      "answer": "Yes. We can connect you with trusted asset-finance partners and help you prepare the documents required for an application."
    },
    {
      "question": "Do you accept trade-ins?",
      "answer": "Yes. Bring your current vehicle for an inspection and valuation. We can apply the agreed value toward your next purchase."
    },
    {
      "question": "How does NTSA logbook transfer work?",
      "answer": "After payment and document checks, we guide you through the NTSA ownership-transfer process and keep you updated until completion."
    },
    {
      "question": "Can I book a test drive?",
      "answer": "Yes. Contact us through WhatsApp to confirm vehicle availability and arrange a convenient test-drive appointment."
    }
  ]'::jsonb;

grant update (
  hero_tagline,
  about_story,
  instagram_url,
  tiktok_url,
  testimonials_json,
  faqs_json,
  updated_at
) on public.dealers to vroomlink_app;

commit;
