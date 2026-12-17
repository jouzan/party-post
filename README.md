# Party Post

[Open Party Post](https://jouzan.github.io/party-post/) · [Direct link](https://party-post-az-j7.jjuzliran.chatgpt.site/)

Create a party, share an invitation, and track who's coming.

1. Sign in as a host and enter the party name, local date and time, and venue.
2. Select **Copy invite link** and send the link to friends.
3. Open **My parties** to check replies and guest notes.

Anyone with the invitation link can see the event details and RSVP without signing in. Only the hosting account can view the guest list. Guests can change their latest response in the same browser.

## Hosting

GitHub Pages serves the entry page from `docs/`. It forwards visitors and invitation IDs to the hosted Party Post app. The app uses Vinext, a Cloudflare Worker, Sites authentication, and a D1 database. The repository contains the schema and migrations. No live party records are included.

GitHub pushes update the entry page. App updates require a separate Sites deployment. For a separate deployment, supply your own Sites project ID in `.openai/hosting.json` and configure D1. See [development notes](DEVELOPMENT.md).
