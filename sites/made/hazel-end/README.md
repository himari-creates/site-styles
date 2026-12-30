# Hazel End

Run `npm start` in this folder with Node.js 24 or newer and open http://localhost:3000. No package installation is needed. Static hosting alone cannot accept bookings.

## Before opening bookings

- Replace the sample varieties, tasting notes and orchard calendar in site.js with the orchard’s own list. The apple drawings are stylised.
- Check season.js for Saturday dates, arrival times and capacity. The sample season covers September and October, with 12 visitors per hour and groups of up to six. Set the server time zone to local orchard time. Dates close at midnight before the visit.
- Add directions and arrival instructions to the booking confirmation in site.js. Visitors receive an on-screen reference only.
- Serve through HTTPS. Keep the SQLite database on persistent private storage, outside any public static directory. Set BOOKINGS_DB to its full path. The default file is visits.sqlite alongside server.cjs. Back it up and restrict access to the orchard team.

## Check the register

From this directory, run the following on the server.

```sh
node -e "const {DatabaseSync}=require('node:sqlite');const db=new DatabaseSync(process.env.BOOKINGS_DB||'visits.sqlite',{readOnly:true}); console.table(db.prepare('SELECT * FROM visits ORDER BY date,time').all())"
```
