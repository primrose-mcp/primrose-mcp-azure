/**
 * AKS (Azure Kubernetes Service) Tools
 *
 * MCP tools for AKS management.
 */

import type { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { z } from 'zod';
import type { AzureClient } from '../client.js';

export function registerAksTools(server: McpServer, client: AzureClient): void {
  // List Managed Clusters
  server.tool(
    'azure_list_aks_clusters',
    'List AKS managed clusters. Can list all in subscription or filter by resource group.',
    {
      subscriptionId: z.string().describe('The subscription ID'),
      resourceGroupName: z.string().optional().describe('Optional: Filter by resource group'),
    },
    async ({ subscriptionId, resourceGroupName }) => {
      try {
        const clusters = await client.listManagedClusters(subscriptionId, resourceGroupName);
        return {
          content: [{ type: 'text', text: JSON.stringify(clusters, null, 2) }],
        };
      } catch (error) {
        return {
          content: [
            {
              type: 'text',
              text: `Failed to list AKS clusters: ${error instanceof Error ? error.message : 'Unknown error'}`,
            },
          ],
          isError: true,
        };
      }
    }
  );

  // Get Managed Cluster
  server.tool(
    'azure_get_aks_cluster',
    'Get details of a specific AKS managed cluster',
    {
      subscriptionId: z.string().describe('The subscription ID'),
      resourceGroupName: z.string().describe('The resource group name'),
      clusterName: z.string().describe('The AKS cluster name'),
    },
    async ({ subscriptionId, resourceGroupName, clusterName }) => {
      try {
        const cluster = await client.getManagedCluster(
          subscriptionId,
          resourceGroupName,
          clusterName
        );
        return {
          content: [{ type: 'text', text: JSON.stringify(cluster, null, 2) }],
        };
      } catch (error) {
        return {
          content: [
            {
              type: 'text',
              text: `Failed to get AKS cluster: ${error instanceof Error ? error.message : 'Unknown error'}`,
            },
          ],
          isError: true,
        };
      }
    }
  );

  // Get Cluster Credentials
  server.tool(
    'azure_get_aks_credentials',
    'Get admin credentials (kubeconfig) for an AKS cluster',
    {
      subscriptionId: z.string().describe('The subscription ID'),
      resourceGroupName: z.string().describe('The resource group name'),
      clusterName: z.string().describe('The AKS cluster name'),
    },
    async ({ subscriptionId, resourceGroupName, clusterName }) => {
      try {
        const credentials = await client.getManagedClusterCredentials(
          subscriptionId,
          resourceGroupName,
          clusterName
        );
        return {
          content: [{ type: 'text', text: JSON.stringify(credentials, null, 2) }],
        };
      } catch (error) {
        return {
          content: [
            {
              type: 'text',
              text: `Failed to get AKS credentials: ${error instanceof Error ? error.message : 'Unknown error'}`,
            },
          ],
          isError: true,
        };
      }
    }
  );

  // List Agent Pools
  server.tool(
    'azure_list_aks_agent_pools',
    'List agent pools (node pools) in an AKS cluster',
    {
      subscriptionId: z.string().describe('The subscription ID'),
      resourceGroupName: z.string().describe('The resource group name'),
      clusterName: z.string().describe('The AKS cluster name'),
    },
    async ({ subscriptionId, resourceGroupName, clusterName }) => {
      try {
        const pools = await client.listAgentPools(subscriptionId, resourceGroupName, clusterName);
        return {
          content: [{ type: 'text', text: JSON.stringify(pools, null, 2) }],
        };
      } catch (error) {
        return {
          content: [
            {
              type: 'text',
              text: `Failed to list agent pools: ${error instanceof Error ? error.message : 'Unknown error'}`,
            },
          ],
          isError: true,
        };
      }
    }
  );

  // Get Agent Pool
  server.tool(
    'azure_get_aks_agent_pool',
    'Get details of a specific agent pool in an AKS cluster',
    {
      subscriptionId: z.string().describe('The subscription ID'),
      resourceGroupName: z.string().describe('The resource group name'),
      clusterName: z.string().describe('The AKS cluster name'),
      agentPoolName: z.string().describe('The agent pool name'),
    },
    async ({ subscriptionId, resourceGroupName, clusterName, agentPoolName }) => {
      try {
        const pool = await client.getAgentPool(
          subscriptionId,
          resourceGroupName,
          clusterName,
          agentPoolName
        );
        return {
          content: [{ type: 'text', text: JSON.stringify(pool, null, 2) }],
        };
      } catch (error) {
        return {
          content: [
            {
              type: 'text',
              text: `Failed to get agent pool: ${error instanceof Error ? error.message : 'Unknown error'}`,
            },
          ],
          isError: true,
        };
      }
    }
  );

  // Start Managed Cluster
  server.tool(
    'azure_start_aks_cluster',
    'Start a stopped AKS cluster',
    {
      subscriptionId: z.string().describe('The subscription ID'),
      resourceGroupName: z.string().describe('The resource group name'),
      clusterName: z.string().describe('The AKS cluster name'),
    },
    async ({ subscriptionId, resourceGroupName, clusterName }) => {
      try {
        await client.startManagedCluster(subscriptionId, resourceGroupName, clusterName);
        return {
          content: [
            {
              type: 'text',
              text: `AKS cluster '${clusterName}' start initiated. This is an async operation.`,
            },
          ],
        };
      } catch (error) {
        return {
          content: [
            {
              type: 'text',
              text: `Failed to start AKS cluster: ${error instanceof Error ? error.message : 'Unknown error'}`,
            },
          ],
          isError: true,
        };
      }
    }
  );

  // Stop Managed Cluster
  server.tool(
    'azure_stop_aks_cluster',
    'Stop an AKS cluster (stops billing for compute)',
    {
      subscriptionId: z.string().describe('The subscription ID'),
      resourceGroupName: z.string().describe('The resource group name'),
      clusterName: z.string().describe('The AKS cluster name'),
    },
    async ({ subscriptionId, resourceGroupName, clusterName }) => {
      try {
        await client.stopManagedCluster(subscriptionId, resourceGroupName, clusterName);
        return {
          content: [
            {
              type: 'text',
              text: `AKS cluster '${clusterName}' stop initiated. This is an async operation.`,
            },
          ],
        };
      } catch (error) {
        return {
          content: [
            {
              type: 'text',
              text: `Failed to stop AKS cluster: ${error instanceof Error ? error.message : 'Unknown error'}`,
            },
          ],
          isError: true,
        };
      }
    }
  );
}
