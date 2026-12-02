// Mengambil postingan terkirim dari akun Buffer dan menyimpannya ke data/posts.json
import { readFile, writeFile, mkdir } from "node:fs/promises";

const KEY = process.env.BUFFER_API_KEY;
if (!KEY) { console.error("BUFFER_API_KEY belum diatur."); process.exit(1); }
const ENDPOINT = "https://api.buffer.com";
const MAX_PAGES = Number(process.env.MAX_PAGES || 4); // naikkan (mis. 40) untuk pengambilan awal
const PAGE = 50;
const OUT = "data/posts.json";

async function gql(query, variables = {}) {
  const r = await fetch(ENDPOINT, {
    method: "POST",
    headers: { "Content-Type": "application/json", Authorization: `Bearer ${KEY}` },
    body: JSON.stringify({ query, variables }),
  });
  const j = await r.json().catch(() => ({}));
  if (!r.ok || j.errors) throw new Error(`Buffer API ${r.status}: ${JSON.stringify(j.errors || j).slice(0, 600)}`);
  return j.data;
}

const Q_ORGS = `query { account { organizations { id name } } }`;
const Q_POSTS = `query($input: PostsInput!, $after: String, $first: Int) {
  posts(input: $input, after: $after, first: $first) {
    pageInfo { hasNextPage endCursor }
    edges { node {
      id text status sentAt dueAt channelService externalLink schedulingType notificationStatus
      channel { name displayName }
    } }
  }
}`;

let old = { updatedAt: null, posts: [] };
try { old = JSON.parse(await readFile(OUT, "utf8")); } catch {}
const byId = new Map(old.posts.map((p) => [p.id, p]));

const orgs = (await gql(Q_ORGS)).account.organizations
  .filter((o) => !process.env.BUFFER_ORG_ID || o.id === process.env.BUFFER_ORG_ID);

for (const org of orgs) {
  let after = null;
  for (let i = 0; i < MAX_PAGES; i++) {
    const d = await gql(Q_POSTS, {
      input: { organizationId: org.id, filter: { status: ["sent"] } },
      after, first: PAGE,
    });
    for (const { node: n } of d.posts.edges || []) {
      byId.set(n.id, {
        id: n.id,
        service: n.channelService,
        channel: n.channel?.displayName || n.channel?.name || "",
        text: n.text || "",
        url: n.externalLink || "",
        sentAt: n.sentAt || n.dueAt || null,
        schedulingType: n.schedulingType || null,
        notificationStatus: n.notificationStatus || null,
      });
    }
    if (!d.posts.pageInfo.hasNextPage) break;
    after = d.posts.pageInfo.endCursor;
  }
}

const posts = [...byId.values()].sort((a, b) => (b.sentAt || "").localeCompare(a.sentAt || ""));
if (JSON.stringify(posts) === JSON.stringify(old.posts)) { console.log("Tidak ada perubahan."); process.exit(0); }
await mkdir("data", { recursive: true });
await writeFile(OUT, JSON.stringify({ updatedAt: new Date().toISOString(), posts }, null, 1));
console.log(`Tersimpan: ${posts.length} postingan.`);
