/**
 * Container Instance Tools
 *
 * MCP tools for Azure Container Instances management.
 */

import type { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { z } from 'zod';
import type { AzureClient } from '../client.js';

export function registerContainerInstanceTools(server: McpServer, client: AzureClient): void {
  // List Container Groups
  server.tool(
    'azure_list_container_groups',
    'List container groups. Can list all in subscription or filter by resource group.',
    {
      subscriptionId: z.string().describe('The subscription ID'),
      resourceGroupName: z.string().optional().describe('Optional: Filter by resource group'),
    },
    async ({ subscriptionId, resourceGroupName }) => {
      try {
        const groups = await client.listContainerGroups(subscriptionId, resourceGroupName);
        return {
          content: [{ type: 'text', text: JSON.stringify(groups, null, 2) }],
        };
      } catch (error) {
        return {
          content: [
            {
              type: 'text',
              text: `Failed to list container groups: ${error instanceof Error ? error.message : 'Unknown error'}`,
            },
          ],
          isError: true,
        };
      }
    }
  );

  // Get Container Group
  server.tool(
    'azure_get_container_group',
    'Get details of a specific container group',
    {
      subscriptionId: z.string().describe('The subscription ID'),
      resourceGroupName: z.string().describe('The resource group name'),
      containerGroupName: z.string().describe('The container group name'),
    },
    async ({ subscriptionId, resourceGroupName, containerGroupName }) => {
      try {
        const group = await client.getContainerGroup(
          subscriptionId,
          resourceGroupName,
          containerGroupName
        );
        return {
          content: [{ type: 'text', text: JSON.stringify(group, null, 2) }],
        };
      } catch (error) {
        return {
          content: [
            {
              type: 'text',
              text: `Failed to get container group: ${error instanceof Error ? error.message : 'Unknown error'}`,
            },
          ],
          isError: true,
        };
      }
    }
  );

  // Start Container Group
  server.tool(
    'azure_start_container_group',
    'Start a container group',
    {
      subscriptionId: z.string().describe('The subscription ID'),
      resourceGroupName: z.string().describe('The resource group name'),
      containerGroupName: z.string().describe('The container group name'),
    },
    async ({ subscriptionId, resourceGroupName, containerGroupName }) => {
      try {
        await client.startContainerGroup(subscriptionId, resourceGroupName, containerGroupName);
        return {
          content: [
            {
              type: 'text',
              text: `Container group '${containerGroupName}' start initiated.`,
            },
          ],
        };
      } catch (error) {
        return {
          content: [
            {
              type: 'text',
              text: `Failed to start container group: ${error instanceof Error ? error.message : 'Unknown error'}`,
            },
          ],
          isError: true,
        };
      }
    }
  );

  // Stop Container Group
  server.tool(
    'azure_stop_container_group',
    'Stop a container group',
    {
      subscriptionId: z.string().describe('The subscription ID'),
      resourceGroupName: z.string().describe('The resource group name'),
      containerGroupName: z.string().describe('The container group name'),
    },
    async ({ subscriptionId, resourceGroupName, containerGroupName }) => {
      try {
        await client.stopContainerGroup(subscriptionId, resourceGroupName, containerGroupName);
        return {
          content: [
            {
              type: 'text',
              text: `Container group '${containerGroupName}' stopped.`,
            },
          ],
        };
      } catch (error) {
        return {
          content: [
            {
              type: 'text',
              text: `Failed to stop container group: ${error instanceof Error ? error.message : 'Unknown error'}`,
            },
          ],
          isError: true,
        };
      }
    }
  );

  // Restart Container Group
  server.tool(
    'azure_restart_container_group',
    'Restart a container group',
    {
      subscriptionId: z.string().describe('The subscription ID'),
      resourceGroupName: z.string().describe('The resource group name'),
      containerGroupName: z.string().describe('The container group name'),
    },
    async ({ subscriptionId, resourceGroupName, containerGroupName }) => {
      try {
        await client.restartContainerGroup(subscriptionId, resourceGroupName, containerGroupName);
        return {
          content: [
            {
              type: 'text',
              text: `Container group '${containerGroupName}' restart initiated.`,
            },
          ],
        };
      } catch (error) {
        return {
          content: [
            {
              type: 'text',
              text: `Failed to restart container group: ${error instanceof Error ? error.message : 'Unknown error'}`,
            },
          ],
          isError: true,
        };
      }
    }
  );

  // Get Container Logs
  server.tool(
    'azure_get_container_logs',
    'Get logs from a container in a container group',
    {
      subscriptionId: z.string().describe('The subscription ID'),
      resourceGroupName: z.string().describe('The resource group name'),
      containerGroupName: z.string().describe('The container group name'),
      containerName: z.string().describe('The container name'),
      tail: z.number().optional().describe('Optional: Number of lines to return from the end'),
    },
    async ({ subscriptionId, resourceGroupName, containerGroupName, containerName, tail }) => {
      try {
        const logs = await client.getContainerLogs(
          subscriptionId,
          resourceGroupName,
          containerGroupName,
          containerName,
          tail
        );
        return {
          content: [{ type: 'text', text: logs }],
        };
      } catch (error) {
        return {
          content: [
            {
              type: 'text',
              text: `Failed to get container logs: ${error instanceof Error ? error.message : 'Unknown error'}`,
            },
          ],
          isError: true,
        };
      }
    }
  );
}
