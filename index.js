// CallDeck - Apollo Proxy Server
// Run with: node server.js
// Requires: npm install express cors node-fetch

const express = require("express");
const cors = require("cors");

// Use built-in fetch (Node 18+) or node-fetch
let fetchFn;
try {
  fetchFn = fetch; // Node 18+
} catch {
  fetchFn = require("node-fetch");
}

const app = express();
const PORT = process.env.PORT || 3001;
const APOLLO_API_KEY = "quBz2pXAc6K3fmDumHxHXw";

app.use(cors());
app.use(express.json());

app.post("/search", async (req, res) => {
  try {
    const { industry, location } = req.body;

    const apolloRes = await fetchFn("https://api.apollo.io/api/v1/mixed_companies/search", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Cache-Control": "no-cache",
        "x-api-key": APOLLO_API_KEY,
      },
      body: JSON.stringify({
        q_organization_keyword_tags: [industry],
        organization_locations: [location],
        page: 1,
        per_page: 20,
      }),
    });

    if (!apolloRes.ok) {
      const errText = await apolloRes.text();
      return res.status(apolloRes.status).json({ error: errText });
    }

    const data = await apolloRes.json();
    const orgs = (data.organizations || []).map((org) => ({
      id: org.id,
      name: org.name,
      industry: org.industry,
      city: org.city,
      state: org.state,
      phone: org.sanitized_phone || org.phone,
      website: org.website_url,
      employees: org.estimated_num_employees,
      founded_year: org.founded_year,
      linkedin_url: org.linkedin_url,
      revenue: org.annual_revenue_printed,
      description: org.short_description,
    }));

    res.json({ organizations: orgs });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.listen(PORT, () => {
  console.log(`\n✅ CallDeck proxy running at http://localhost:${PORT}`);
  console.log(`   Open calldeck.html in your browser to start.\n`);
});
