# Azure MCP Server

A Model Context Protocol (MCP) server that enables AI assistants to interact with Microsoft Azure. Manage virtual machines, storage, databases, Kubernetes, and more across your Azure subscriptions.

[![Primrose MCP](https://img.shields.io/badge/Primrose-MCP-6366f1)](https://primrose.dev/mcp/azure)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://opensource.org/licenses/MIT)

**[View on Primrose](https://primrose.dev/mcp/azure)** | **[Documentation](https://primrose.dev/docs)**

---

## Features

- **AKS** - Manage Azure Kubernetes Service clusters
- **Container Instances** - Deploy and manage container instances
- **Cosmos DB** - Work with globally distributed databases
- **DNS** - Configure DNS zones and records
- **Functions** - Deploy and manage serverless functions
- **Key Vault** - Store and retrieve secrets and keys
- **Resource Groups** - Organize and manage resource groups
- **SQL** - Manage Azure SQL databases and servers
- **Storage Accounts** - Configure blob, file, queue, and table storage
- **Subscriptions** - List and manage subscriptions
- **Virtual Machines** - Create, control, and monitor VMs
- **Web Apps** - Deploy and manage App Service applications

## Quick Start

### Using Primrose SDK (Recommended)

The fastest way to get started is with the [Primrose SDK](https://github.com/primrose-mcp/primrose-sdk), which handles authentication and provides tool definitions formatted for your LLM provider.

```bash
npm install primrose-mcp
```

```typescript
import { Primrose } from 'primrose-mcp';

const primrose = new Primrose({
  apiKey: 'prm_xxxxx',
  provider: 'anthropic', // or 'openai', 'google', 'amazon', etc.
});

// List available Azure tools
const tools = await primrose.listTools({ mcpServer: 'azure' });

// Call a tool
const result = await primrose.callTool('azure_list_vms', {
  subscriptionId: 'xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxxxx'
});
```

[Get your Primrose API key](https://primrose.dev) to start building.

### Manual Installation

If you prefer to self-host, you can deploy this MCP server directly to Cloudflare Workers.

```bash
git clone https://github.com/primrose-mcp/primrose-mcp-azure.git
cd primrose-mcp-azure
bun install
bun run deploy
```

## Configuration

This server uses a multi-tenant architecture where credentials are passed via request headers.

### Required Headers

| Header | Description |
|--------|-------------|
| `X-Azure-Access-Token` | OAuth 2.0 bearer token from Azure AD |

### Optional Headers

| Header | Description |
|--------|-------------|
| `X-Azure-Subscription-Id` | Default subscription ID for operations |

### Getting Credentials

1. Register an application in [Azure AD](https://portal.azure.com/#blade/Microsoft_AAD_RegisteredApps/ApplicationsListBlade)
2. Grant API permissions for Azure Resource Manager
3. Generate a client secret or use managed identity
4. Obtain an access token via OAuth 2.0 flow

## Available Tools

### Virtual Machines
- `azure_list_vms` - List virtual machines
- `azure_get_vm` - Get VM details
- `azure_get_vm_status` - Get VM runtime status
- `azure_start_vm` - Start a VM
- `azure_stop_vm` - Stop a VM

### Resource Groups
- `azure_list_resource_groups` - List resource groups
- `azure_get_resource_group` - Get resource group details
- `azure_create_resource_group` - Create a resource group

### Storage Accounts
- `azure_list_storage_accounts` - List storage accounts
- `azure_get_storage_account` - Get storage account details
- `azure_list_containers` - List blob containers

### SQL
- `azure_list_sql_servers` - List SQL servers
- `azure_list_sql_databases` - List databases

### Key Vault
- `azure_list_key_vaults` - List Key Vaults
- `azure_get_secret` - Get a secret value

### Web Apps
- `azure_list_web_apps` - List App Service apps
- `azure_get_web_app` - Get web app details

### AKS
- `azure_list_aks_clusters` - List Kubernetes clusters
- `azure_get_aks_cluster` - Get cluster details

## Development

```bash
bun run dev
bun run typecheck
bun run lint
bun run inspector
```

## Related Resources

- [Primrose SDK](https://github.com/primrose-mcp/primrose-sdk)
- [Azure REST API Documentation](https://docs.microsoft.com/en-us/rest/api/azure/)
- [Model Context Protocol](https://modelcontextprotocol.io)

## License

MIT License - see [LICENSE](LICENSE) for details.
