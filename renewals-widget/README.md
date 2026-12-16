# Renewal Radar widget

A Claude iPhone widget: the next insurance renewals, the days left on a colored sign (red within a week, amber within a month, blue after that, gray once past), and a link to each policy where one is given.

It is a feed widget: the list lives in `data.json`, which Claude updates from chat. `data.sample.json` shows the shape (`client`, `policy`, `carrier`, `date` as YYYY-MM-DD, optional `url`).

- `widget.js`, `widget.json`, `data.json`: the widget (published through the Claude artifact of the type "iPhone widget").
- `look.json`: the look chosen with the builder.
- Generated files (`index.html`, `preview.json`, `start.js`, `kept/`) are not committed.
