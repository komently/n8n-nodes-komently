# n8n-nodes-komently

This is an n8n community node for [Komently](https://komently.com). It lets you manage Instagram and Facebook comment-to-DM automations from your n8n workflows, and start workflows when something happens in Komently.

Komently answers Instagram and Facebook comments with a DM: someone comments a keyword on your post and gets your link, guide or offer in their inbox.

[n8n](https://n8n.io/) is a [fair-code licensed](https://docs.n8n.io/sustainable-use-license/) workflow automation platform.

## Installation

Follow the [installation guide](https://docs.n8n.io/integrations/community-nodes/installation/) in the n8n community nodes documentation. The package name is `n8n-nodes-komently`.

## Credentials

1. In Komently, open **Settings → API** and create an API key. The API is included in the Pro plan and custom plans.
2. Choose **Read and write** if your workflow creates or changes anything, or uses the Komently Trigger. A read-only key is enough for workflows that only read.
3. In n8n, create a **Komently API** credential and paste the key (it starts with `kmt_live_`).

## Operations

### Komently

| Resource | Operations |
| --- | --- |
| Account | Get, Get Many, Get Posts, Sync Posts |
| Automation | Create, Get, Get Many, Update, Delete, Enable, Disable, Get Results, Copy |
| Lead | Get Many |
| Contact | Get Many |
| Tracked Link | Create, Get, Get Many, Delete, Get Clicks |
| Connection Link | Create, Get, Get Many, Cancel |
| Plan and Usage | Get |

### Komently Trigger

Starts a workflow on these events:

- **Lead Captured**: someone shared their email address through an automation.
- **Automation Triggered**: an automation answered a comment or a message.
- **Account Disconnected**: Instagram or Facebook signed an account out of Komently.

The trigger registers a webhook in Komently when the workflow is activated and removes it when the workflow is deactivated. Every delivery is checked against Komently's signature. Your n8n must be reachable on a public `https` address.

## Example workflows

**Send new leads to a Google Sheet**

1. Komently Trigger with the event **Lead Captured**.
2. Google Sheets → Append Row with `{{$json.data.email}}`, `{{$json.data.instagram_username}}` and `{{$json.data.trigger_keywords}}`.

**Create an automation for a new post**

1. Komently → Account → Sync Posts, then Get Posts.
2. Komently → Automation → Create, with Posts set to **Chosen Posts** and the post ID from step 1.

**Get told when an account needs reconnecting**

1. Komently Trigger with the event **Account Disconnected**.
2. Komently → Connection Link → Create, with **Reconnect Account ID** set to `{{$json.data.account_id}}`.
3. Send the link by email or Slack.

## Compatibility

Built and tested with n8n 2.x and the n8n nodes API version 1.

## Resources

- [Komently developer documentation](https://komently.com/developers/)
- [n8n community nodes documentation](https://docs.n8n.io/integrations/#community-nodes)

## License

[MIT](LICENSE)
