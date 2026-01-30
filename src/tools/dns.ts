/**
 * DNS Zone Tools
 *
 * MCP tools for Azure DNS Zone management.
 */

import type { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { z } from 'zod';
import type { AzureClient } from '../client.js';

export function registerDnsTools(server: McpServer, client: AzureClient): void {
  // List DNS Zones
  server.tool(
    'azure_list_dns_zones',
    'List DNS zones. Can list all in subscription or filter by resource group.',
    {
      subscriptionId: z.string().describe('The subscription ID'),
      resourceGroupName: z.string().optional().describe('Optional: Filter by resource group'),
    },
    async ({ subscriptionId, resourceGroupName }) => {
      try {
        const zones = await client.listDnsZones(subscriptionId, resourceGroupName);
        return {
          content: [{ type: 'text', text: JSON.stringify(zones, null, 2) }],
        };
      } catch (error) {
        return {
          content: [
            {
              type: 'text',
              text: `Failed to list DNS zones: ${error instanceof Error ? error.message : 'Unknown error'}`,
            },
          ],
          isError: true,
        };
      }
    }
  );

  // Get DNS Zone
  server.tool(
    'azure_get_dns_zone',
    'Get details of a specific DNS zone',
    {
      subscriptionId: z.string().describe('The subscription ID'),
      resourceGroupName: z.string().describe('The resource group name'),
      zoneName: z.string().describe('The DNS zone name (e.g., example.com)'),
    },
    async ({ subscriptionId, resourceGroupName, zoneName }) => {
      try {
        const zone = await client.getDnsZone(subscriptionId, resourceGroupName, zoneName);
        return {
          content: [{ type: 'text', text: JSON.stringify(zone, null, 2) }],
        };
      } catch (error) {
        return {
          content: [
            {
              type: 'text',
              text: `Failed to get DNS zone: ${error instanceof Error ? error.message : 'Unknown error'}`,
            },
          ],
          isError: true,
        };
      }
    }
  );

  // List DNS Record Sets
  server.tool(
    'azure_list_dns_records',
    'List DNS record sets in a zone. Can filter by record type.',
    {
      subscriptionId: z.string().describe('The subscription ID'),
      resourceGroupName: z.string().describe('The resource group name'),
      zoneName: z.string().describe('The DNS zone name (e.g., example.com)'),
      recordType: z
        .enum(['A', 'AAAA', 'CNAME', 'MX', 'NS', 'PTR', 'SOA', 'SRV', 'TXT', 'CAA'])
        .optional()
        .describe('Optional: Filter by record type'),
    },
    async ({ subscriptionId, resourceGroupName, zoneName, recordType }) => {
      try {
        const records = await client.listDnsRecordSets(
          subscriptionId,
          resourceGroupName,
          zoneName,
          recordType
        );
        return {
          content: [{ type: 'text', text: JSON.stringify(records, null, 2) }],
        };
      } catch (error) {
        return {
          content: [
            {
              type: 'text',
              text: `Failed to list DNS records: ${error instanceof Error ? error.message : 'Unknown error'}`,
            },
          ],
          isError: true,
        };
      }
    }
  );

  // Get DNS Record Set
  server.tool(
    'azure_get_dns_record',
    'Get a specific DNS record set',
    {
      subscriptionId: z.string().describe('The subscription ID'),
      resourceGroupName: z.string().describe('The resource group name'),
      zoneName: z.string().describe('The DNS zone name (e.g., example.com)'),
      recordType: z
        .enum(['A', 'AAAA', 'CNAME', 'MX', 'NS', 'PTR', 'SOA', 'SRV', 'TXT', 'CAA'])
        .describe('The record type'),
      recordSetName: z.string().describe('The record set name (e.g., www, @)'),
    },
    async ({ subscriptionId, resourceGroupName, zoneName, recordType, recordSetName }) => {
      try {
        const record = await client.getDnsRecordSet(
          subscriptionId,
          resourceGroupName,
          zoneName,
          recordType,
          recordSetName
        );
        return {
          content: [{ type: 'text', text: JSON.stringify(record, null, 2) }],
        };
      } catch (error) {
        return {
          content: [
            {
              type: 'text',
              text: `Failed to get DNS record: ${error instanceof Error ? error.message : 'Unknown error'}`,
            },
          ],
          isError: true,
        };
      }
    }
  );
}
