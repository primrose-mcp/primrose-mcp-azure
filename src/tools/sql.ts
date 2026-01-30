/**
 * Azure SQL Tools
 *
 * MCP tools for Azure SQL Database management.
 */

import type { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { z } from 'zod';
import type { AzureClient } from '../client.js';

export function registerSqlTools(server: McpServer, client: AzureClient): void {
  // List SQL Servers
  server.tool(
    'azure_list_sql_servers',
    'List Azure SQL servers. Can list all in subscription or filter by resource group.',
    {
      subscriptionId: z.string().describe('The subscription ID'),
      resourceGroupName: z.string().optional().describe('Optional: Filter by resource group'),
    },
    async ({ subscriptionId, resourceGroupName }) => {
      try {
        const servers = await client.listSqlServers(subscriptionId, resourceGroupName);
        return {
          content: [{ type: 'text', text: JSON.stringify(servers, null, 2) }],
        };
      } catch (error) {
        return {
          content: [
            {
              type: 'text',
              text: `Failed to list SQL servers: ${error instanceof Error ? error.message : 'Unknown error'}`,
            },
          ],
          isError: true,
        };
      }
    }
  );

  // Get SQL Server
  server.tool(
    'azure_get_sql_server',
    'Get details of a specific Azure SQL server',
    {
      subscriptionId: z.string().describe('The subscription ID'),
      resourceGroupName: z.string().describe('The resource group name'),
      serverName: z.string().describe('The SQL server name'),
    },
    async ({ subscriptionId, resourceGroupName, serverName }) => {
      try {
        const server = await client.getSqlServer(subscriptionId, resourceGroupName, serverName);
        return {
          content: [{ type: 'text', text: JSON.stringify(server, null, 2) }],
        };
      } catch (error) {
        return {
          content: [
            {
              type: 'text',
              text: `Failed to get SQL server: ${error instanceof Error ? error.message : 'Unknown error'}`,
            },
          ],
          isError: true,
        };
      }
    }
  );

  // List SQL Databases
  server.tool(
    'azure_list_sql_databases',
    'List databases on an Azure SQL server',
    {
      subscriptionId: z.string().describe('The subscription ID'),
      resourceGroupName: z.string().describe('The resource group name'),
      serverName: z.string().describe('The SQL server name'),
    },
    async ({ subscriptionId, resourceGroupName, serverName }) => {
      try {
        const databases = await client.listSqlDatabases(
          subscriptionId,
          resourceGroupName,
          serverName
        );
        return {
          content: [{ type: 'text', text: JSON.stringify(databases, null, 2) }],
        };
      } catch (error) {
        return {
          content: [
            {
              type: 'text',
              text: `Failed to list SQL databases: ${error instanceof Error ? error.message : 'Unknown error'}`,
            },
          ],
          isError: true,
        };
      }
    }
  );

  // Get SQL Database
  server.tool(
    'azure_get_sql_database',
    'Get details of a specific Azure SQL database',
    {
      subscriptionId: z.string().describe('The subscription ID'),
      resourceGroupName: z.string().describe('The resource group name'),
      serverName: z.string().describe('The SQL server name'),
      databaseName: z.string().describe('The database name'),
    },
    async ({ subscriptionId, resourceGroupName, serverName, databaseName }) => {
      try {
        const database = await client.getSqlDatabase(
          subscriptionId,
          resourceGroupName,
          serverName,
          databaseName
        );
        return {
          content: [{ type: 'text', text: JSON.stringify(database, null, 2) }],
        };
      } catch (error) {
        return {
          content: [
            {
              type: 'text',
              text: `Failed to get SQL database: ${error instanceof Error ? error.message : 'Unknown error'}`,
            },
          ],
          isError: true,
        };
      }
    }
  );
}
