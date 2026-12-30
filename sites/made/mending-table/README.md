# The Mending Table

Run `npm start` in this directory with Node.js. Open http://localhost:3000. No packages need installing. Use the Node server for intake. A static host alone cannot accept reports.

Reports go to `items.jsonl` in this directory, one JSON record per line. Set the INBOX environment variable to a private persistent file path when deploying. Only the server operator should have access. The server does not serve the inbox over HTTP. The form collects a first name, item type, description and intended Sunday. No booking or email is created.

Set PORT to change the listening port. For public hosting, use HTTPS and limit submission rates at the reverse proxy. Review and delete old reports after each café.

Before publishing, replace the example stories in the guides object in site.js with the library’s own repair notes and confirm what volunteers can accept.
