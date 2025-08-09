# Slack Message Scraper (TypeScript)

A TypeScript/Node.js application that scrapes messages from specific Slack channels within a time frame and stores them in Coda tables. Features automated weekly execution via GitHub Actions with comprehensive type safety and modern development tools.

## 🚀 Features

-   🔍 **Smart Message Filtering** - Search for specific patterns in Slack messages
-   ⏰ **Flexible Time Windows** - Configurable message retrieval periods
-   🔄 **Automated Scheduling** - Weekly GitHub Actions execution
-   🐳 **Docker Development** - Containerized local development environment
-   🛡️ **Type Safety** - Full TypeScript implementation with strict typing

## 📁 Project Structure

```
slack-scraper/
├── src/
│   └── index.ts                 # Main application entry point
├── dist/                        # Compiled JavaScript (auto-generated)
├── .github/workflows/           # GitHub Actions automation
├── package.json                 # Dependencies and scripts
├── tsconfig.json               # TypeScript configuration
├── Dockerfile                  # Development container
├── docker-compose.yml          # Container orchestration
└── README.md                   # Documentation
```

## 📋 Prerequisites

### Slack Setup

1. **Create a Slack App**:

    - Visit https://api.slack.com/apps
    - Click "Create New App" → "From scratch"
    - Name your app and select your workspace

2. **Configure OAuth Scopes**:

    ```
    channels:history    # Read public channel messages
    channels:read       # View basic channel information
    groups:history      # Read private channel messages (optional)
    groups:read         # View basic private channel info (optional)
    users:read          # Access user profile information
    ```

3. **Install App & Get Token**:
    - Install the app to your workspace
    - Copy the "Bot User OAuth Token" (starts with `xoxb-`)
    - Invite bot to target channels: `/invite @your-bot-name`

## 🛠 Local Development Setup

### Prerequisites

-   Node.js 18+ and Yarn installed
-   Docker and Docker Compose (for containerized development)

### Quick Start

1. **Clone and Setup**:

```bash
git clone <your-repo-url>
cd slack-scraper
cp .env.example .env
```

2. **Configure Environment**:
   Edit `.env` with your credentials:

```bash
SLACK_BOT_TOKEN=xoxb-your-token
SLACK_CHANNEL_NAME=your-channel
SEARCH_PATTERN=important
DAYS_BACK=7
EMAIL_SUFIX=@gmail.com
```

### Development Options

#### Option 1: Docker Development (Recommended)

```bash
# Build and run once
docker-compose --profile dev up --build

# Run with hot reload (rebuilds on file changes)
docker-compose --profile hot-reload up --build

# Interactive development
docker-compose --profile hot-reload run --rm slack-scraper-dev bash
```

#### Option 2: Native Node.js Development

```bash
# Install dependencies
yarn install

# Development mode (with hot reload)
yarn dev

# Build and run production
yarn build
yarn start

# Code quality checks
yarn lint
yarn type-check
```

### Development Commands

```bash
# Core development
yarn dev          # Run with ts-node (development)
yarn build        # Compile TypeScript to dist/
yarn start        # Run compiled JavaScript

# Code quality
yarn lint         # Check code style
yarn lint:fix     # Fix linting issues
yarn type-check   # Verify TypeScript types

# Utilities
yarn clean        # Remove dist/ folder
```

## 🚀 GitHub Actions Setup

### Required Secrets

Add these secrets in your GitHub repository settings:

| Secret Name       | Description           | Example        |
| ----------------- | --------------------- | -------------- |
| `SLACK_BOT_TOKEN` | Slack bot OAuth token | `xoxb-123...`  |
| `CODA_API_TOKEN`  | Coda API token        | `abc123...`    |
| `CODA_DOC_ID`     | Coda document ID      | `_dABC123DEF`  |
| `CODA_TABLE_ID`   | Coda table ID         | `table-abc123` |

### Optional Variables

Configure these repository variables for flexibility:

| Variable Name        | Description            | Default    |
| -------------------- | ---------------------- | ---------- |
| `SLACK_CHANNEL_NAME` | Target channel name    | `general`  |
| `SEARCH_PATTERN`     | Text pattern to search | `` (empty) |
| `DAYS_BACK`          | Days to look back      | `7`        |

### Workflow Schedule

-   **Automatic**: Every Monday at 9:00 AM UTC
-   **Manual**: Trigger from Actions tab anytime

## ⚙️ Configuration Options

| Environment Variable | Description           | Default       | Required |
| -------------------- | --------------------- | ------------- | -------- |
| `SLACK_BOT_TOKEN`    | Slack bot OAuth token | -             | ✅       |
| `CODA_API_TOKEN`     | Coda API token        | -             | ✅       |
| `CODA_DOC_ID`        | Coda document ID      | -             | ✅       |
| `CODA_TABLE_ID`      | Coda table ID         | -             | ✅       |
| `SLACK_CHANNEL_NAME` | Target channel name   | `general`     | ❌       |
| `SEARCH_PATTERN`     | Text pattern filter   | ``            | ❌       |
| `DAYS_BACK`          | Days to look back     | `7`           | ❌       |
| `NODE_ENV`           | Environment mode      | `development` | ❌       |
| `LOG_LEVEL`          | Logging verbosity     | `info`        | ❌       |

## 🔧 How It Works

1. **Authentication** - Connects to Slack and Coda APIs using tokens
2. **Channel Resolution** - Converts channel name to internal ID
3. **Message Retrieval** - Fetches messages within time window with pagination
4. **Pattern Filtering** - Applies search pattern if specified
5. **User Enrichment** - Adds user names, emails, display names
6. **Data Storage** - Inserts into Coda with duplicate prevention
7. **Error Handling** - Comprehensive logging and graceful failures

## 🐛 Troubleshooting

### Common Issues

**Channel not found**

-   Ensure bot is invited: `/invite @your-bot-name`
-   Check channel name matches exactly (without #)

**Permission denied**

-   Verify bot has required OAuth scopes
-   Confirm bot is installed in workspace

**Coda insertion failed**

-   Check table column names match exactly
-   Verify API token has write permissions
-   Ensure document/table IDs are correct

**No messages found**

-   Adjust time window (`DAYS_BACK`)
-   Check search pattern is not too restrictive
-   Verify channel has messages in time range

### Development Debugging

**Docker Issues**:

```bash
# View logs
docker-compose logs -f slack-scraper

# Interactive debugging
docker-compose --profile hot-reload run --rm slack-scraper-dev bash
yarn dev
```

**TypeScript Issues**:

```bash
# Check types
yarn type-check

# View detailed errors
yarn build --verbose
```

**Dependency Issues**:

```bash
# Clean install
rm -rf node_modules yarn.lock
yarn install
```

## 🔒 Security Best Practices

-   ✅ Never commit API tokens to version control
-   ✅ Use GitHub secrets for sensitive data
-   ✅ Docker containers run as non-root users
-   ✅ API tokens have minimal required permissions
-   ✅ Environment variables for all configuration
-   ✅ Comprehensive input validation and error handling

## 🚀 Customization Ideas

The application can be extended to support:

-   **Advanced Filtering** - Regex patterns, user-based filters
-   **Notifications** - Slack/email alerts when messages found
-   **Message Threading** - Include reply chains and reactions
-   **Scheduled Variations** - Daily, hourly, or custom schedules
-   **Data Analytics** - Message sentiment, frequency analysis

**Need Help?** Check the troubleshooting section or review the GitHub Actions logs for detailed error information.
