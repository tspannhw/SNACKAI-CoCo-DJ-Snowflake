# DJ Data Deck - Snowflake Database Manager

A DJ deck-styled React dashboard for monitoring and managing the Snowflake DEMO database. Built with React 18, Vite, Recharts, and Lucide icons.

## Features

- **Monitor** - Real-time storage, table distribution, activity, and row count charts
- **Explore** - Schema explorer with search, filtering, and live activity feed
- **Validate** - Data quality checks (null, uniqueness, referential integrity, range, format, freshness, completeness, accuracy)
- **Test** - Test suite dashboard with pass/fail rates across schema validation, data integrity, performance, security, and business rules
- **Document** - AI-assisted documentation generation per table
- **Query** - SQL query console with result display


![DJUI](https://github.com/tspannhw/SNACKAI-CoCo-Quick/blob/main/images/dj1.png?raw=true)

![DJUI](https://github.com/tspannhw/SNACKAI-CoCo-Quick/blob/main/images/dj2.png?raw=true)

![DJUI](https://github.com/tspannhw/SNACKAI-CoCo-Quick/blob/main/images/dj3.png?raw=true)

![DJUI](https://github.com/tspannhw/SNACKAI-CoCo-Quick/blob/main/images/dj4.png?raw=true)

![DJUI](https://github.com/tspannhw/SNACKAI-CoCo-Quick/blob/main/images/dj5.png?raw=true)

![DJUI](https://github.com/tspannhw/SNACKAI-CoCo-Quick/blob/main/images/dj6.png?raw=true)


## Quick Start

```bash
./manage.sh install   # Install dependencies
./manage.sh start     # Start dev server (http://localhost:5173)
```

## Management Script

All operations are handled via `manage.sh`:

| Command | Description |
|---------|-------------|
| `./manage.sh install` | Install npm dependencies |
| `./manage.sh setup` | Full setup (install + build) |
| `./manage.sh start` | Start Vite dev server |
| `./manage.sh stop` | Stop running dev/preview servers |
| `./manage.sh status` | Show project and process status |
| `./manage.sh logs` | Show recent build/dev output |
| `./manage.sh build` | Production build to `dist/` |
| `./manage.sh serve` | Preview production build |
| `./manage.sh test` | Run lint + build validation |
| `./manage.sh clean` | Remove `node_modules/` and `dist/` |
| `./manage.sh help` | Show usage |

## Project Structure

```
djay-snowflake/
├── index.html              # Entry HTML
├── vite.config.js          # Vite configuration
├── package.json            # Dependencies and scripts
├── manage.sh               # Management script
├── .gitignore              # Git ignore rules
├── scripts/                # Legacy shell scripts
│   ├── build.sh
│   ├── serve.sh
│   ├── start.sh
│   └── test.sh
└── src/
    ├── main.jsx            # React entry point
    ├── App.jsx             # Main application component
    ├── components/
    │   ├── ActivityFeed.jsx      # Live activity feed + metrics panel
    │   ├── Charts.jsx            # Storage, distribution, activity, row count charts
    │   ├── DJControls.jsx        # Turntable, VU meter, fader, mixer components
    │   ├── DocumentationPanel.jsx # AI doc generation panel
    │   ├── QueryEditor.jsx       # SQL query console
    │   ├── SchemaExplorer.jsx    # Schema/table browser
    │   └── ValidationPanel.jsx   # Data quality + test suite panels
    ├── data/
    │   └── demoDatabase.js # Static DEMO database metadata (schemas, tables, metrics)
    ├── hooks/
    │   └── useDJDeck.js    # Custom hooks (animation, schema filter, validation)
    ├── styles/
    │   └── djdeck.css      # DJ-themed dark UI styles
    └── utils/
        └── logger.js       # Structured logger with localStorage persistence
```

## Tech Stack

- **React 18** - UI framework
- **Vite 5** - Build tool and dev server
- **Recharts** - Chart library (bar, pie, area charts)
- **Lucide React** - Icon library

## Requirements

- Node.js >= 16
- npm >= 8
