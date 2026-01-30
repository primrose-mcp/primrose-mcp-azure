/**
 * Web App (App Service) Tools
 *
 * MCP tools for Azure App Service management.
 */

import type { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { z } from 'zod';
import type { AzureClient } from '../client.js';

export function registerWebAppTools(server: McpServer, client: AzureClient): void {
  // List Web Apps
  server.tool(
    'azure_list_web_apps',
    'List web apps (App Service). Can list all in subscription or filter by resource group.',
    {
      subscriptionId: z.string().describe('The subscription ID'),
      resourceGroupName: z.string().optional().describe('Optional: Filter by resource group'),
    },
    async ({ subscriptionId, resourceGroupName }) => {
      try {
        const webApps = await client.listWebApps(subscriptionId, resourceGroupName);
        return {
          content: [{ type: 'text', text: JSON.stringify(webApps, null, 2) }],
        };
      } catch (error) {
        return {
          content: [
            {
              type: 'text',
              text: `Failed to list web apps: ${error instanceof Error ? error.message : 'Unknown error'}`,
            },
          ],
          isError: true,
        };
      }
    }
  );

  // Get Web App
  server.tool(
    'azure_get_web_app',
    'Get details of a specific web app',
    {
      subscriptionId: z.string().describe('The subscription ID'),
      resourceGroupName: z.string().describe('The resource group name'),
      siteName: z.string().describe('The web app name'),
    },
    async ({ subscriptionId, resourceGroupName, siteName }) => {
      try {
        const webApp = await client.getWebApp(subscriptionId, resourceGroupName, siteName);
        return {
          content: [{ type: 'text', text: JSON.stringify(webApp, null, 2) }],
        };
      } catch (error) {
        return {
          content: [
            {
              type: 'text',
              text: `Failed to get web app: ${error instanceof Error ? error.message : 'Unknown error'}`,
            },
          ],
          isError: true,
        };
      }
    }
  );

  // Start Web App
  server.tool(
    'azure_start_web_app',
    'Start a web app',
    {
      subscriptionId: z.string().describe('The subscription ID'),
      resourceGroupName: z.string().describe('The resource group name'),
      siteName: z.string().describe('The web app name'),
    },
    async ({ subscriptionId, resourceGroupName, siteName }) => {
      try {
        await client.startWebApp(subscriptionId, resourceGroupName, siteName);
        return {
          content: [
            {
              type: 'text',
              text: `Web app '${siteName}' started successfully.`,
            },
          ],
        };
      } catch (error) {
        return {
          content: [
            {
              type: 'text',
              text: `Failed to start web app: ${error instanceof Error ? error.message : 'Unknown error'}`,
            },
          ],
          isError: true,
        };
      }
    }
  );

  // Stop Web App
  server.tool(
    'azure_stop_web_app',
    'Stop a web app',
    {
      subscriptionId: z.string().describe('The subscription ID'),
      resourceGroupName: z.string().describe('The resource group name'),
      siteName: z.string().describe('The web app name'),
    },
    async ({ subscriptionId, resourceGroupName, siteName }) => {
      try {
        await client.stopWebApp(subscriptionId, resourceGroupName, siteName);
        return {
          content: [
            {
              type: 'text',
              text: `Web app '${siteName}' stopped successfully.`,
            },
          ],
        };
      } catch (error) {
        return {
          content: [
            {
              type: 'text',
              text: `Failed to stop web app: ${error instanceof Error ? error.message : 'Unknown error'}`,
            },
          ],
          isError: true,
        };
      }
    }
  );

  // Restart Web App
  server.tool(
    'azure_restart_web_app',
    'Restart a web app',
    {
      subscriptionId: z.string().describe('The subscription ID'),
      resourceGroupName: z.string().describe('The resource group name'),
      siteName: z.string().describe('The web app name'),
    },
    async ({ subscriptionId, resourceGroupName, siteName }) => {
      try {
        await client.restartWebApp(subscriptionId, resourceGroupName, siteName);
        return {
          content: [
            {
              type: 'text',
              text: `Web app '${siteName}' restarted successfully.`,
            },
          ],
        };
      } catch (error) {
        return {
          content: [
            {
              type: 'text',
              text: `Failed to restart web app: ${error instanceof Error ? error.message : 'Unknown error'}`,
            },
          ],
          isError: true,
        };
      }
    }
  );

  // List Web App Slots
  server.tool(
    'azure_list_web_app_slots',
    'List deployment slots for a web app',
    {
      subscriptionId: z.string().describe('The subscription ID'),
      resourceGroupName: z.string().describe('The resource group name'),
      siteName: z.string().describe('The web app name'),
    },
    async ({ subscriptionId, resourceGroupName, siteName }) => {
      try {
        const slots = await client.listWebAppSlots(subscriptionId, resourceGroupName, siteName);
        return {
          content: [{ type: 'text', text: JSON.stringify(slots, null, 2) }],
        };
      } catch (error) {
        return {
          content: [
            {
              type: 'text',
              text: `Failed to list slots: ${error instanceof Error ? error.message : 'Unknown error'}`,
            },
          ],
          isError: true,
        };
      }
    }
  );
}
