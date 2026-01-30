/**
 * Resource Group Tools
 *
 * MCP tools for Azure resource group management.
 */

import type { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { z } from 'zod';
import type { AzureClient } from '../client.js';

export function registerResourceGroupTools(server: McpServer, client: AzureClient): void {
  // List Resource Groups
  server.tool(
    'azure_list_resource_groups',
    'List all resource groups in a subscription',
    {
      subscriptionId: z.string().describe('The subscription ID'),
    },
    async ({ subscriptionId }) => {
      try {
        const resourceGroups = await client.listResourceGroups(subscriptionId);
        return {
          content: [{ type: 'text', text: JSON.stringify(resourceGroups, null, 2) }],
        };
      } catch (error) {
        return {
          content: [
            {
              type: 'text',
              text: `Failed to list resource groups: ${error instanceof Error ? error.message : 'Unknown error'}`,
            },
          ],
          isError: true,
        };
      }
    }
  );

  // Get Resource Group
  server.tool(
    'azure_get_resource_group',
    'Get details of a specific resource group',
    {
      subscriptionId: z.string().describe('The subscription ID'),
      resourceGroupName: z.string().describe('The resource group name'),
    },
    async ({ subscriptionId, resourceGroupName }) => {
      try {
        const resourceGroup = await client.getResourceGroup(subscriptionId, resourceGroupName);
        return {
          content: [{ type: 'text', text: JSON.stringify(resourceGroup, null, 2) }],
        };
      } catch (error) {
        return {
          content: [
            {
              type: 'text',
              text: `Failed to get resource group: ${error instanceof Error ? error.message : 'Unknown error'}`,
            },
          ],
          isError: true,
        };
      }
    }
  );

  // Create Resource Group
  server.tool(
    'azure_create_resource_group',
    'Create a new resource group',
    {
      subscriptionId: z.string().describe('The subscription ID'),
      resourceGroupName: z.string().describe('The resource group name'),
      location: z.string().describe('The Azure region (e.g., eastus, westeurope)'),
      tags: z.record(z.string(), z.string()).optional().describe('Optional tags for the resource group'),
    },
    async ({ subscriptionId, resourceGroupName, location, tags }) => {
      try {
        const resourceGroup = await client.createResourceGroup(
          subscriptionId,
          resourceGroupName,
          location,
          tags as Record<string, string> | undefined
        );
        return {
          content: [{ type: 'text', text: JSON.stringify(resourceGroup, null, 2) }],
        };
      } catch (error) {
        return {
          content: [
            {
              type: 'text',
              text: `Failed to create resource group: ${error instanceof Error ? error.message : 'Unknown error'}`,
            },
          ],
          isError: true,
        };
      }
    }
  );

  // Delete Resource Group
  server.tool(
    'azure_delete_resource_group',
    'Delete a resource group and all its resources (use with caution)',
    {
      subscriptionId: z.string().describe('The subscription ID'),
      resourceGroupName: z.string().describe('The resource group name'),
    },
    async ({ subscriptionId, resourceGroupName }) => {
      try {
        await client.deleteResourceGroup(subscriptionId, resourceGroupName);
        return {
          content: [
            {
              type: 'text',
              text: `Resource group '${resourceGroupName}' deletion initiated. This is an async operation.`,
            },
          ],
        };
      } catch (error) {
        return {
          content: [
            {
              type: 'text',
              text: `Failed to delete resource group: ${error instanceof Error ? error.message : 'Unknown error'}`,
            },
          ],
          isError: true,
        };
      }
    }
  );
}
