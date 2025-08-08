# Bandwidth Scrapper (TypeScript)

An application that scrapes messages from a specific slack channel within a time frame, and stores them in Coda tables. This application automatically executes weekly via Github Actions with type saftey.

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
    chat:write          # Send messages (optional, for notifications)
    ```

3. **Install App & Get Token**:
    - Install the app to your workspace
    - Copy the "Bot User OAuth Token" (starts with `xoxb-`)
    - Invite bot to target channels: `/invite @your-bot-name`

### Coda Setup

1. **Create Coda Table** with these exact columns:
    ```
    Message ID      (Text)
    ```
