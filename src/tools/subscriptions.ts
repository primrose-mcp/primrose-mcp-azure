/**
 * Subscription Tools
 *
 * MCP tools for Azure subscription management.
 */

import type { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { z } from 'zod';
import type { AzureClient } from '../client.js';

export function registerSubscriptionTools(server: McpServer, client: AzureClient): void {
  // List Subscriptions
  server.tool(
    'azure_list_subscriptions',
    'List all Azure subscriptions accessible with the current credentials',
    {},
    async () => {
      try {
        const subscriptions = await client.listSubscriptions();
        return {
          content: [{ type: 'text', text: JSON.stringify(subscriptions, null, 2) }],
        };
      } catch (error) {
        return {
          content: [
            {
              type: 'text',
              text: `Failed to list subscriptions: ${error instanceof Error ? error.message : 'Unknown error'}`,
            },
          ],
          isError: true,
        };
      }
    }
  );

  // Get Subscription
  server.tool(
    'azure_get_subscription',
    'Get details of a specific Azure subscription',
    {
      subscriptionId: z.string().describe('The subscription ID'),
    },
    async ({ subscriptionId }) => {
      try {
        const subscription = await client.getSubscription(subscriptionId);
        return {
          content: [{ type: 'text', text: JSON.stringify(subscription, null, 2) }],
        };
      } catch (error) {
        return {
          content: [
            {
              type: 'text',
              text: `Failed to get subscription: ${error instanceof Error ? error.message : 'Unknown error'}`,
            },
          ],
          isError: true,
        };
      }
    }
  );

  // List Locations
  server.tool(
    'azure_list_locations',
    'List all available Azure locations/regions for a subscription',
    {
      subscriptionId: z.string().describe('The subscription ID'),
    },
    async ({ subscriptionId }) => {
      try {
        const locations = await client.listLocations(subscriptionId);
        return {
          content: [{ type: 'text', text: JSON.stringify(locations, null, 2) }],
        };
      } catch (error) {
        return {
          content: [
            {
              type: 'text',
              text: `Failed to list locations: ${error instanceof Error ? error.message : 'Unknown error'}`,
            },
          ],
          isError: true,
        };
      }
    }
  );
}
