import fetch from "node-fetch";
import { createClient } from "@supabase/supabase-js";

const supabase = createClient(
  process.env.SUPABASE_URL,
  process.env.SUPABASE_SERVICE_ROLE_KEY
);

const DISCORD_WEBHOOK_URL = process.env.DISCORD_WEBHOOK_URL;

async function main() {
  const lead = {
    company_name: "Testbolag AB",
    orgnr: "559000-0000",
    sni: "62010",
    municipality: "Stockholm",
    website: "",
    emails: ["info@testbolag.se"],
    score: 80,
    signals: ["NO_WEBSITE", "TEST"],
    source_url: "https://example.com"
  };

  const { data, error } = await supabase
    .from("leads")
    .insert(lead)
    .select()
    .single();

  if (error) throw error;

  await fetch(DISCORD_WEBHOOK_URL, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({
      username: "LeadBot",
      embeds: [{
        title: `${data.company_name} — score ${data.score}`,
        fields: [
          { name: "Org.nr", value: data.orgnr || "—", inline: true },
          { name: "Ort", value: data.municipality || "—", inline: true },
          { name: "Webb", value: data.website || "saknas" },
          { name: "E-post", value: data.emails.join(", ") }
        ]
      }]
    })
  });

  console.log("DONE");
}

main().catch(err => {
  console.error(err);
  process.exit(1);
});
