/**
 * Key Vault Tools
 *
 * MCP tools for Azure Key Vault management.
 */

import type { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { z } from 'zod';
import type { AzureClient } from '../client.js';

export function registerKeyVaultTools(server: McpServer, client: AzureClient): void {
  // List Key Vaults
  server.tool(
    'azure_list_key_vaults',
    'List Key Vaults. Can list all in subscription or filter by resource group.',
    {
      subscriptionId: z.string().describe('The subscription ID'),
      resourceGroupName: z.string().optional().describe('Optional: Filter by resource group'),
    },
    async ({ subscriptionId, resourceGroupName }) => {
      try {
        const vaults = await client.listKeyVaults(subscriptionId, resourceGroupName);
        return {
          content: [{ type: 'text', text: JSON.stringify(vaults, null, 2) }],
        };
      } catch (error) {
        return {
          content: [
            {
              type: 'text',
              text: `Failed to list Key Vaults: ${error instanceof Error ? error.message : 'Unknown error'}`,
            },
          ],
          isError: true,
        };
      }
    }
  );

  // Get Key Vault
  server.tool(
    'azure_get_key_vault',
    'Get details of a specific Key Vault',
    {
      subscriptionId: z.string().describe('The subscription ID'),
      resourceGroupName: z.string().describe('The resource group name'),
      vaultName: z.string().describe('The Key Vault name'),
    },
    async ({ subscriptionId, resourceGroupName, vaultName }) => {
      try {
        const vault = await client.getKeyVault(subscriptionId, resourceGroupName, vaultName);
        return {
          content: [{ type: 'text', text: JSON.stringify(vault, null, 2) }],
        };
      } catch (error) {
        return {
          content: [
            {
              type: 'text',
              text: `Failed to get Key Vault: ${error instanceof Error ? error.message : 'Unknown error'}`,
            },
          ],
          isError: true,
        };
      }
    }
  );
}
