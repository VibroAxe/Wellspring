# Characters live in the browser's local storage only

There are no accounts, no server, and for now no export, import or sync: characters are stored in local storage on the device that created them. The app has to run as static files on GitHub Pages, and moving characters between devices was explicitly not wanted for version 1. The stored data carries a schema version so that export or sync can be added later without losing existing characters. If a record cannot be read, the app says so and asks before wiping it, and keeps a copy under a separate key; it never replaces it silently.
