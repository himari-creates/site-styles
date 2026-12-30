# Spore Log

Run `node server.mjs` from this folder and visit http://localhost:3000. Node 20 or later works without any package installation. The PORT environment variable changes the port. SPORE_DB can point to a writable file on persistent storage. The default is finds.json in this directory.

The server supports one process and a small group of trusted walkers. Anyone with access can read and post. Use a private network or add authentication and moderation before public use. The server only serves the website assets and the finds endpoint. Do not serve the data file from a public static host.

Opening index.html directly uses a separate local journal in browser storage. Local entries do not sync.

Replace the sample observations and Portland walks in site.js before inviting members. Walk dates currently use the next three Sundays. The emergency guidance is for the US.
