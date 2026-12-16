# World Clock widget

A Claude iPhone widget. Every 5 minutes it moves on to another major city (26 of them) and shows the time there, the date, how far ahead or behind you it is, and the weather now (Open-Meteo). The card takes the sky of that city: blue by day, rust at dusk and dawn, navy at night. Large sizes add an analog dial and the next cities.

- `widget.js`, `widget.json`: the widget (published through the Claude artifact of the type "iPhone widget").
- `look.json`: the look chosen with the builder.
- Generated files (`index.html`, `preview.json`, `start.js`, `replies.json`, `kept/`) are not committed.
