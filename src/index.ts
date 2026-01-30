/**
 * Azure MCP Server - Main Entry Point
 *
 * This file sets up the MCP server using Cloudflare's Agents SDK.
 *
 * MULTI-TENANT ARCHITECTURE:
 * Tenant credentials (OAuth tokens) are parsed from request headers,
 * allowing a single server deployment to serve multiple customers.
 *
 * Required Headers:
 * - X-Azure-Access-Token: OAuth bearer token from Azure AD
 *
 * Optional Headers:
 * - X-Azure-Subscription-Id: Default subscription ID for operations
 */

import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { McpAgent } from 'agents/mcp';
import { createAzureClient } from './client.js';
import {
  registerAksTools,
  registerContainerInstanceTools,
  registerCosmosDBTools,
  registerDnsTools,
  registerFunctionTools,
  registerKeyVaultTools,
  registerResourceGroupTools,
  registerSqlTools,
  registerStorageAccountTools,
  registerSubscriptionTools,
  registerVirtualMachineTools,
  registerWebAppTools,
} from './tools/index.js';
import {
  type Env,
  type TenantCredentials,
  parseTenantCredentials,
  validateCredentials,
} from './types/env.js';

// =============================================================================
// MCP Server Configuration
// =============================================================================

const SERVER_NAME = 'primrose-mcp-azure';
const SERVER_VERSION = '1.0.0';

// =============================================================================
// MCP Agent (Stateful - uses Durable Objects)
// =============================================================================

/**
 * McpAgent provides stateful MCP sessions backed by Durable Objects.
 *
 * NOTE: For multi-tenant deployments, use the stateless mode (Option 2) instead.
 */
export class AzureMcpAgent extends McpAgent<Env> {
  server = new McpServer({
    name: SERVER_NAME,
    version: SERVER_VERSION,
  });

  async init() {
    throw new Error(
      'Stateful mode (McpAgent) is not supported for multi-tenant deployments. ' +
        'Use the stateless /mcp endpoint with X-Azure-Access-Token header instead.'
    );
  }
}

// =============================================================================
// Stateless MCP Server (Recommended - no Durable Objects needed)
// =============================================================================

/**
 * Creates a stateless MCP server instance with tenant-specific credentials.
 *
 * MULTI-TENANT: Each request provides credentials via headers, allowing
 * a single server deployment to serve multiple tenants.
 *
 * @param credentials - Tenant credentials parsed from request headers
 */
function createStatelessServer(credentials: TenantCredentials): McpServer {
  const server = new McpServer({
    name: SERVER_NAME,
    version: SERVER_VERSION,
  });

  // Create client with tenant-specific credentials
  const client = createAzureClient(credentials);

  // Register all Azure tools
  registerSubscriptionTools(server, client);
  registerResourceGroupTools(server, client);
  registerVirtualMachineTools(server, client);
  registerWebAppTools(server, client);
  registerStorageAccountTools(server, client);
  registerFunctionTools(server, client);
  registerCosmosDBTools(server, client);
  registerSqlTools(server, client);
  registerKeyVaultTools(server, client);
  registerContainerInstanceTools(server, client);
  registerAksTools(server, client);
  registerDnsTools(server, client);

  // Test connection tool
  server.tool(
    'azure_test_connection',
    'Test the connection to Azure using the provided credentials',
    {},
    async () => {
      try {
        const result = await client.testConnection();
        return {
          content: [{ type: 'text', text: JSON.stringify(result, null, 2) }],
        };
      } catch (error) {
        return {
          content: [
            {
              type: 'text',
              text: `Connection failed: ${error instanceof Error ? error.message : 'Unknown error'}`,
            },
          ],
          isError: true,
        };
      }
    }
  );

  return server;
}

// =============================================================================
// Worker Export
// =============================================================================

export default {
  /**
   * Main fetch handler for the Worker
   */
  async fetch(request: Request, env: Env, ctx: ExecutionContext): Promise<Response> {
    const url = new URL(request.url);

    // Health check endpoint
    if (url.pathname === '/health') {
      return new Response(JSON.stringify({ status: 'ok', server: SERVER_NAME }), {
        headers: { 'Content-Type': 'application/json' },
      });
    }

    // ==========================================================================
    // Stateless MCP with Streamable HTTP (Recommended for multi-tenant)
    // ==========================================================================
    if (url.pathname === '/mcp' && request.method === 'POST') {
      // Parse tenant credentials from request headers
      const credentials = parseTenantCredentials(request);

      // Validate credentials are present
      try {
        validateCredentials(credentials);
      } catch (error) {
        return new Response(
          JSON.stringify({
            error: 'Unauthorized',
            message: error instanceof Error ? error.message : 'Invalid credentials',
            required_headers: ['X-Azure-Access-Token'],
          }),
          {
            status: 401,
            headers: { 'Content-Type': 'application/json' },
          }
        );
      }

      // Create server with tenant-specific credentials
      const server = createStatelessServer(credentials);

      // Import and use createMcpHandler for streamable HTTP
      const { createMcpHandler } = await import('agents/mcp');
      const handler = createMcpHandler(server);
      return handler(request, env, ctx);
    }

    // SSE endpoint for legacy clients
    if (url.pathname === '/sse') {
      return new Response('SSE endpoint requires Durable Objects. Enable in wrangler.jsonc.', {
        status: 501,
      });
    }

    // Default response
    return new Response(
      JSON.stringify({
        name: SERVER_NAME,
        version: SERVER_VERSION,
        description: 'Multi-tenant Azure MCP Server',
        endpoints: {
          mcp: '/mcp (POST) - Streamable HTTP MCP endpoint',
          health: '/health - Health check',
        },
        authentication: {
          description: 'Pass tenant credentials via request headers',
          required_headers: {
            'X-Azure-Access-Token': 'OAuth 2.0 bearer token from Azure AD',
          },
          optional_headers: {
            'X-Azure-Subscription-Id': 'Default subscription ID for operations',
          },
          how_to_get_token:
            'Use Azure CLI: az account get-access-token --resource https://management.azure.com/',
        },
        available_tools: [
          // Subscriptions
          'azure_list_subscriptions',
          'azure_get_subscription',
          'azure_list_locations',
          // Resource Groups
          'azure_list_resource_groups',
          'azure_get_resource_group',
          'azure_create_resource_group',
          'azure_delete_resource_group',
          // Virtual Machines
          'azure_list_vms',
          'azure_get_vm',
          'azure_get_vm_status',
          'azure_start_vm',
          'azure_stop_vm',
          'azure_restart_vm',
          'azure_deallocate_vm',
          // Web Apps
          'azure_list_web_apps',
          'azure_get_web_app',
          'azure_start_web_app',
          'azure_stop_web_app',
          'azure_restart_web_app',
          'azure_list_web_app_slots',
          // Storage
          'azure_list_storage_accounts',
          'azure_get_storage_account',
          'azure_list_storage_account_keys',
          'azure_regenerate_storage_account_key',
          // Functions
          'azure_list_function_apps',
          'azure_get_function_app',
          'azure_list_functions',
          'azure_get_function',
          // Cosmos DB
          'azure_list_cosmosdb_accounts',
          'azure_get_cosmosdb_account',
          'azure_list_cosmosdb_keys',
          // SQL
          'azure_list_sql_servers',
          'azure_get_sql_server',
          'azure_list_sql_databases',
          'azure_get_sql_database',
          // Key Vault
          'azure_list_key_vaults',
          'azure_get_key_vault',
          // Container Instances
          'azure_list_container_groups',
          'azure_get_container_group',
          'azure_start_container_group',
          'azure_stop_container_group',
          'azure_restart_container_group',
          'azure_get_container_logs',
          // AKS
          'azure_list_aks_clusters',
          'azure_get_aks_cluster',
          'azure_get_aks_credentials',
          'azure_list_aks_agent_pools',
          'azure_get_aks_agent_pool',
          'azure_start_aks_cluster',
          'azure_stop_aks_cluster',
          // DNS
          'azure_list_dns_zones',
          'azure_get_dns_zone',
          'azure_list_dns_records',
          'azure_get_dns_record',
          // Connection
          'azure_test_connection',
        ],
      }),
      {
        headers: { 'Content-Type': 'application/json' },
      }
    );
  },
};
