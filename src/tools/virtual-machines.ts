/**
 * Virtual Machine Tools
 *
 * MCP tools for Azure virtual machine management.
 */

import type { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { z } from 'zod';
import type { AzureClient } from '../client.js';

export function registerVirtualMachineTools(server: McpServer, client: AzureClient): void {
  // List Virtual Machines
  server.tool(
    'azure_list_vms',
    'List virtual machines. Can list all in subscription or filter by resource group.',
    {
      subscriptionId: z.string().describe('The subscription ID'),
      resourceGroupName: z.string().optional().describe('Optional: Filter by resource group'),
    },
    async ({ subscriptionId, resourceGroupName }) => {
      try {
        const vms = await client.listVirtualMachines(subscriptionId, resourceGroupName);
        return {
          content: [{ type: 'text', text: JSON.stringify(vms, null, 2) }],
        };
      } catch (error) {
        return {
          content: [
            {
              type: 'text',
              text: `Failed to list VMs: ${error instanceof Error ? error.message : 'Unknown error'}`,
            },
          ],
          isError: true,
        };
      }
    }
  );

  // Get Virtual Machine
  server.tool(
    'azure_get_vm',
    'Get details of a specific virtual machine',
    {
      subscriptionId: z.string().describe('The subscription ID'),
      resourceGroupName: z.string().describe('The resource group name'),
      vmName: z.string().describe('The virtual machine name'),
    },
    async ({ subscriptionId, resourceGroupName, vmName }) => {
      try {
        const vm = await client.getVirtualMachine(subscriptionId, resourceGroupName, vmName);
        return {
          content: [{ type: 'text', text: JSON.stringify(vm, null, 2) }],
        };
      } catch (error) {
        return {
          content: [
            {
              type: 'text',
              text: `Failed to get VM: ${error instanceof Error ? error.message : 'Unknown error'}`,
            },
          ],
          isError: true,
        };
      }
    }
  );

  // Get Virtual Machine Instance View (runtime status)
  server.tool(
    'azure_get_vm_status',
    'Get the runtime status/instance view of a virtual machine (power state, agent status, etc.)',
    {
      subscriptionId: z.string().describe('The subscription ID'),
      resourceGroupName: z.string().describe('The resource group name'),
      vmName: z.string().describe('The virtual machine name'),
    },
    async ({ subscriptionId, resourceGroupName, vmName }) => {
      try {
        const instanceView = await client.getVirtualMachineInstanceView(
          subscriptionId,
          resourceGroupName,
          vmName
        );
        return {
          content: [{ type: 'text', text: JSON.stringify(instanceView, null, 2) }],
        };
      } catch (error) {
        return {
          content: [
            {
              type: 'text',
              text: `Failed to get VM status: ${error instanceof Error ? error.message : 'Unknown error'}`,
            },
          ],
          isError: true,
        };
      }
    }
  );

  // Start Virtual Machine
  server.tool(
    'azure_start_vm',
    'Start a virtual machine',
    {
      subscriptionId: z.string().describe('The subscription ID'),
      resourceGroupName: z.string().describe('The resource group name'),
      vmName: z.string().describe('The virtual machine name'),
    },
    async ({ subscriptionId, resourceGroupName, vmName }) => {
      try {
        await client.startVirtualMachine(subscriptionId, resourceGroupName, vmName);
        return {
          content: [
            {
              type: 'text',
              text: `Virtual machine '${vmName}' start initiated. This is an async operation.`,
            },
          ],
        };
      } catch (error) {
        return {
          content: [
            {
              type: 'text',
              text: `Failed to start VM: ${error instanceof Error ? error.message : 'Unknown error'}`,
            },
          ],
          isError: true,
        };
      }
    }
  );

  // Stop Virtual Machine
  server.tool(
    'azure_stop_vm',
    'Stop (power off) a virtual machine. Note: This does not deallocate - you will still be charged.',
    {
      subscriptionId: z.string().describe('The subscription ID'),
      resourceGroupName: z.string().describe('The resource group name'),
      vmName: z.string().describe('The virtual machine name'),
    },
    async ({ subscriptionId, resourceGroupName, vmName }) => {
      try {
        await client.stopVirtualMachine(subscriptionId, resourceGroupName, vmName);
        return {
          content: [
            {
              type: 'text',
              text: `Virtual machine '${vmName}' stop initiated. This is an async operation. Note: VM is not deallocated - use azure_deallocate_vm to stop billing.`,
            },
          ],
        };
      } catch (error) {
        return {
          content: [
            {
              type: 'text',
              text: `Failed to stop VM: ${error instanceof Error ? error.message : 'Unknown error'}`,
            },
          ],
          isError: true,
        };
      }
    }
  );

  // Restart Virtual Machine
  server.tool(
    'azure_restart_vm',
    'Restart a virtual machine',
    {
      subscriptionId: z.string().describe('The subscription ID'),
      resourceGroupName: z.string().describe('The resource group name'),
      vmName: z.string().describe('The virtual machine name'),
    },
    async ({ subscriptionId, resourceGroupName, vmName }) => {
      try {
        await client.restartVirtualMachine(subscriptionId, resourceGroupName, vmName);
        return {
          content: [
            {
              type: 'text',
              text: `Virtual machine '${vmName}' restart initiated. This is an async operation.`,
            },
          ],
        };
      } catch (error) {
        return {
          content: [
            {
              type: 'text',
              text: `Failed to restart VM: ${error instanceof Error ? error.message : 'Unknown error'}`,
            },
          ],
          isError: true,
        };
      }
    }
  );

  // Deallocate Virtual Machine
  server.tool(
    'azure_deallocate_vm',
    'Deallocate a virtual machine (stops billing for compute resources)',
    {
      subscriptionId: z.string().describe('The subscription ID'),
      resourceGroupName: z.string().describe('The resource group name'),
      vmName: z.string().describe('The virtual machine name'),
    },
    async ({ subscriptionId, resourceGroupName, vmName }) => {
      try {
        await client.deallocateVirtualMachine(subscriptionId, resourceGroupName, vmName);
        return {
          content: [
            {
              type: 'text',
              text: `Virtual machine '${vmName}' deallocation initiated. This is an async operation. Compute billing will stop once deallocated.`,
            },
          ],
        };
      } catch (error) {
        return {
          content: [
            {
              type: 'text',
              text: `Failed to deallocate VM: ${error instanceof Error ? error.message : 'Unknown error'}`,
            },
          ],
          isError: true,
        };
      }
    }
  );
}
