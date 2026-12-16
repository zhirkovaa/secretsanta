# Secret Santa 🎁

Online Secret Santa draw for any group of people. No sign-up, no server.

## How it works
1. The organizer enters the names (3 to 100). A whole list can be pasted at once, one name per line or comma-separated.
2. **Check the list**: names must be non-empty and unique. The list gets an ID (e.g. `T6BHK6`) and the pairs are drawn right away, hidden from everyone.
3. Each person has **Copy / WhatsApp / Telegram** buttons with their own personal link. **The list locks after the first share**: names can't be changed and pairs can't be redrawn, links can only be resent.
4. Each participant opens their link, clicks "Open the gift" and sees who they're giving a gift to.

Everyone is placed in one big circle: nobody draws themselves and no two people draw each other.

## Under the hood
- A single static `index.html`, works on GitHub Pages or any static host.
- Each personal link carries the group data and its owner's pair in the `#` part of the URL, which is never sent to a server.
- Locked groups are kept in the organizer's browser ("My groups") so links can be resent.

The organizer could technically open someone else's link — it runs on trust, like drawing names from a hat.
