/**
 * Storage Account Tools
 *
 * MCP tools for Azure Storage account management.
 */

import type { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { z } from 'zod';
import type { AzureClient } from '../client.js';

export function registerStorageAccountTools(server: McpServer, client: AzureClient): void {
  // List Storage Accounts
  server.tool(
    'azure_list_storage_accounts',
    'List storage accounts. Can list all in subscription or filter by resource group.',
    {
      subscriptionId: z.string().describe('The subscription ID'),
      resourceGroupName: z.string().optional().describe('Optional: Filter by resource group'),
    },
    async ({ subscriptionId, resourceGroupName }) => {
      try {
        const accounts = await client.listStorageAccounts(subscriptionId, resourceGroupName);
        return {
          content: [{ type: 'text', text: JSON.stringify(accounts, null, 2) }],
        };
      } catch (error) {
        return {
          content: [
            {
              type: 'text',
              text: `Failed to list storage accounts: ${error instanceof Error ? error.message : 'Unknown error'}`,
            },
          ],
          isError: true,
        };
      }
    }
  );

  // Get Storage Account
  server.tool(
    'azure_get_storage_account',
    'Get details of a specific storage account',
    {
      subscriptionId: z.string().describe('The subscription ID'),
      resourceGroupName: z.string().describe('The resource group name'),
      accountName: z.string().describe('The storage account name'),
    },
    async ({ subscriptionId, resourceGroupName, accountName }) => {
      try {
        const account = await client.getStorageAccount(
          subscriptionId,
          resourceGroupName,
          accountName
        );
        return {
          content: [{ type: 'text', text: JSON.stringify(account, null, 2) }],
        };
      } catch (error) {
        return {
          content: [
            {
              type: 'text',
              text: `Failed to get storage account: ${error instanceof Error ? error.message : 'Unknown error'}`,
            },
          ],
          isError: true,
        };
      }
    }
  );

  // List Storage Account Keys
  server.tool(
    'azure_list_storage_account_keys',
    'List access keys for a storage account',
    {
      subscriptionId: z.string().describe('The subscription ID'),
      resourceGroupName: z.string().describe('The resource group name'),
      accountName: z.string().describe('The storage account name'),
    },
    async ({ subscriptionId, resourceGroupName, accountName }) => {
      try {
        const keys = await client.listStorageAccountKeys(
          subscriptionId,
          resourceGroupName,
          accountName
        );
        return {
          content: [{ type: 'text', text: JSON.stringify(keys, null, 2) }],
        };
      } catch (error) {
        return {
          content: [
            {
              type: 'text',
              text: `Failed to list storage account keys: ${error instanceof Error ? error.message : 'Unknown error'}`,
            },
          ],
          isError: true,
        };
      }
    }
  );

  // Regenerate Storage Account Key
  server.tool(
    'azure_regenerate_storage_account_key',
    'Regenerate an access key for a storage account',
    {
      subscriptionId: z.string().describe('The subscription ID'),
      resourceGroupName: z.string().describe('The resource group name'),
      accountName: z.string().describe('The storage account name'),
      keyName: z.enum(['key1', 'key2']).describe('The key to regenerate (key1 or key2)'),
    },
    async ({ subscriptionId, resourceGroupName, accountName, keyName }) => {
      try {
        const keys = await client.regenerateStorageAccountKey(
          subscriptionId,
          resourceGroupName,
          accountName,
          keyName
        );
        return {
          content: [
            {
              type: 'text',
              text: `Key '${keyName}' regenerated successfully.\n\n${JSON.stringify(keys, null, 2)}`,
            },
          ],
        };
      } catch (error) {
        return {
          content: [
            {
              type: 'text',
              text: `Failed to regenerate key: ${error instanceof Error ? error.message : 'Unknown error'}`,
            },
          ],
          isError: true,
        };
      }
    }
  );
}
