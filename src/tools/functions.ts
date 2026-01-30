/**
 * Azure Functions Tools
 *
 * MCP tools for Azure Functions management.
 */

import type { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { z } from 'zod';
import type { AzureClient } from '../client.js';

export function registerFunctionTools(server: McpServer, client: AzureClient): void {
  // List Function Apps
  server.tool(
    'azure_list_function_apps',
    'List Azure Function Apps. Can list all in subscription or filter by resource group.',
    {
      subscriptionId: z.string().describe('The subscription ID'),
      resourceGroupName: z.string().optional().describe('Optional: Filter by resource group'),
    },
    async ({ subscriptionId, resourceGroupName }) => {
      try {
        const apps = await client.listFunctionApps(subscriptionId, resourceGroupName);
        return {
          content: [{ type: 'text', text: JSON.stringify(apps, null, 2) }],
        };
      } catch (error) {
        return {
          content: [
            {
              type: 'text',
              text: `Failed to list function apps: ${error instanceof Error ? error.message : 'Unknown error'}`,
            },
          ],
          isError: true,
        };
      }
    }
  );

  // Get Function App
  server.tool(
    'azure_get_function_app',
    'Get details of a specific Azure Function App',
    {
      subscriptionId: z.string().describe('The subscription ID'),
      resourceGroupName: z.string().describe('The resource group name'),
      functionAppName: z.string().describe('The Function App name'),
    },
    async ({ subscriptionId, resourceGroupName, functionAppName }) => {
      try {
        const app = await client.getFunctionApp(subscriptionId, resourceGroupName, functionAppName);
        return {
          content: [{ type: 'text', text: JSON.stringify(app, null, 2) }],
        };
      } catch (error) {
        return {
          content: [
            {
              type: 'text',
              text: `Failed to get function app: ${error instanceof Error ? error.message : 'Unknown error'}`,
            },
          ],
          isError: true,
        };
      }
    }
  );

  // List Functions in a Function App
  server.tool(
    'azure_list_functions',
    'List functions within a Function App',
    {
      subscriptionId: z.string().describe('The subscription ID'),
      resourceGroupName: z.string().describe('The resource group name'),
      functionAppName: z.string().describe('The Function App name'),
    },
    async ({ subscriptionId, resourceGroupName, functionAppName }) => {
      try {
        const functions = await client.listFunctions(
          subscriptionId,
          resourceGroupName,
          functionAppName
        );
        return {
          content: [{ type: 'text', text: JSON.stringify(functions, null, 2) }],
        };
      } catch (error) {
        return {
          content: [
            {
              type: 'text',
              text: `Failed to list functions: ${error instanceof Error ? error.message : 'Unknown error'}`,
            },
          ],
          isError: true,
        };
      }
    }
  );

  // Get Function
  server.tool(
    'azure_get_function',
    'Get details of a specific function within a Function App',
    {
      subscriptionId: z.string().describe('The subscription ID'),
      resourceGroupName: z.string().describe('The resource group name'),
      functionAppName: z.string().describe('The Function App name'),
      functionName: z.string().describe('The function name'),
    },
    async ({ subscriptionId, resourceGroupName, functionAppName, functionName }) => {
      try {
        const func = await client.getFunction(
          subscriptionId,
          resourceGroupName,
          functionAppName,
          functionName
        );
        return {
          content: [{ type: 'text', text: JSON.stringify(func, null, 2) }],
        };
      } catch (error) {
        return {
          content: [
            {
              type: 'text',
              text: `Failed to get function: ${error instanceof Error ? error.message : 'Unknown error'}`,
            },
          ],
          isError: true,
        };
      }
    }
  );
}
