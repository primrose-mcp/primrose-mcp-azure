/**
 * Cosmos DB Tools
 *
 * MCP tools for Azure Cosmos DB management.
 */

import type { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { z } from 'zod';
import type { AzureClient } from '../client.js';

export function registerCosmosDBTools(server: McpServer, client: AzureClient): void {
  // List Cosmos DB Accounts
  server.tool(
    'azure_list_cosmosdb_accounts',
    'List Cosmos DB accounts. Can list all in subscription or filter by resource group.',
    {
      subscriptionId: z.string().describe('The subscription ID'),
      resourceGroupName: z.string().optional().describe('Optional: Filter by resource group'),
    },
    async ({ subscriptionId, resourceGroupName }) => {
      try {
        const accounts = await client.listCosmosDBAccounts(subscriptionId, resourceGroupName);
        return {
          content: [{ type: 'text', text: JSON.stringify(accounts, null, 2) }],
        };
      } catch (error) {
        return {
          content: [
            {
              type: 'text',
              text: `Failed to list Cosmos DB accounts: ${error instanceof Error ? error.message : 'Unknown error'}`,
            },
          ],
          isError: true,
        };
      }
    }
  );

  // Get Cosmos DB Account
  server.tool(
    'azure_get_cosmosdb_account',
    'Get details of a specific Cosmos DB account',
    {
      subscriptionId: z.string().describe('The subscription ID'),
      resourceGroupName: z.string().describe('The resource group name'),
      accountName: z.string().describe('The Cosmos DB account name'),
    },
    async ({ subscriptionId, resourceGroupName, accountName }) => {
      try {
        const account = await client.getCosmosDBAccount(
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
              text: `Failed to get Cosmos DB account: ${error instanceof Error ? error.message : 'Unknown error'}`,
            },
          ],
          isError: true,
        };
      }
    }
  );

  // List Cosmos DB Keys
  server.tool(
    'azure_list_cosmosdb_keys',
    'List access keys for a Cosmos DB account',
    {
      subscriptionId: z.string().describe('The subscription ID'),
      resourceGroupName: z.string().describe('The resource group name'),
      accountName: z.string().describe('The Cosmos DB account name'),
    },
    async ({ subscriptionId, resourceGroupName, accountName }) => {
      try {
        const keys = await client.listCosmosDBKeys(subscriptionId, resourceGroupName, accountName);
        return {
          content: [{ type: 'text', text: JSON.stringify(keys, null, 2) }],
        };
      } catch (error) {
        return {
          content: [
            {
              type: 'text',
              text: `Failed to list Cosmos DB keys: ${error instanceof Error ? error.message : 'Unknown error'}`,
            },
          ],
          isError: true,
        };
      }
    }
  );
}
