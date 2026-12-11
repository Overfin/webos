# Overfin for webOS

The Overfin app for LG TVs (webOS), the same as [Overfin for Android](https://github.com/Overfin/android)
on Android TV: the same pages, looks and texts. It asks for a server's
address, checks that it's an Overfin server, then shows that server's own
site. The site comes from the server, so it updates with it: an app release
is only needed when the app's own part changes.

Not here yet from the Android app: its Licenses page and its home-screen
shortcut to one server.

It can hold several servers, each with its own account. With none yet, the
app opens on adding one; otherwise on its list of servers, to open, add or
remove one. Removing a server takes it off the list; its sign-in stays on
the TV.

Addresses must use https, but for a private network's address written as
such (as `192.168.1.10`, a server's gateway on its LAN) or the TV's own
(`127.0.0.1`, `[::1]`), which may be plain http: the same rules as Overfin for Android.

The check asks the server's `/api/v1/info`, and the list shows each server's
logo from its `/api/v1/branding`. webOS's browser labels both cross-site
requests, which servers answer from Overfin 0.13.0; an older server can't
be added.

## Build

With the webOS CLI (`@webos-tools/cli`, Node 20 or later):

```
node --test
ares-package --no-minify app
```

To try it on a TV in Developer Mode, registered with `ares-setup-device`:

```
ares-install --device <name> io.github.overfin.webos_0.2.1_all.ipk
ares-launch --device <name> io.github.overfin.webos
```

## How it's made

Overfin for webOS's maintainer defines its product vision, architecture, security model and engineering rules, and retains authority over design decisions. Claude (Anthropic's AI) writes most of the code within those rules. Claude's commits carry a `Co-Authored-By: Claude` trailer. The code is checked by its automated tests. It hasn't had an independent security review yet.

## License

Copyright © 2026 The Overfin contributors. Licensed under the [GNU Affero General Public License, version 3](LICENSE) only (AGPL-3.0-only).
