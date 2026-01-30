/**
 * Azure API Client
 *
 * This file handles all HTTP communication with the Azure REST API.
 *
 * MULTI-TENANT: This client receives credentials per-request via TenantCredentials,
 * allowing a single server to serve multiple tenants with different OAuth tokens.
 */

import type {
  AgentPool,
  ContainerGroup,
  CosmosDBAccount,
  CosmosDBKeys,
  DnsRecordSet,
  DnsZone,
  FunctionEnvelope,
  KeyVault,
  Location,
  ManagedCluster,
  PaginatedResponse,
  ResourceGroup,
  SqlDatabase,
  SqlServer,
  StorageAccount,
  StorageAccountKeys,
  Subscription,
  VirtualMachine,
  VirtualMachineInstanceView,
  WebApp,
} from './types/entities.js';
import type { TenantCredentials } from './types/env.js';
import { AuthenticationError, AzureApiError, RateLimitError } from './utils/errors.js';

// =============================================================================
// Configuration
// =============================================================================

const AZURE_MANAGEMENT_URL = 'https://management.azure.com';

// API Versions for different services
const API_VERSIONS = {
  subscriptions: '2022-12-01',
  resources: '2021-04-01',
  compute: '2024-03-01',
  web: '2023-12-01',
  storage: '2023-05-01',
  cosmosDb: '2024-05-15',
  sql: '2023-08-01-preview',
  keyVault: '2023-07-01',
  containerInstance: '2023-05-01',
  aks: '2024-02-01',
  dns: '2018-05-01',
} as const;

// =============================================================================
// Azure Client Interface
// =============================================================================

export interface AzureClient {
  // Connection
  testConnection(): Promise<{ connected: boolean; message: string }>;

  // Subscriptions
  listSubscriptions(): Promise<Subscription[]>;
  getSubscription(subscriptionId: string): Promise<Subscription>;
  listLocations(subscriptionId: string): Promise<Location[]>;

  // Resource Groups
  listResourceGroups(subscriptionId: string): Promise<ResourceGroup[]>;
  getResourceGroup(subscriptionId: string, resourceGroupName: string): Promise<ResourceGroup>;
  createResourceGroup(
    subscriptionId: string,
    resourceGroupName: string,
    location: string,
    tags?: Record<string, string>
  ): Promise<ResourceGroup>;
  deleteResourceGroup(subscriptionId: string, resourceGroupName: string): Promise<void>;

  // Virtual Machines
  listVirtualMachines(subscriptionId: string, resourceGroupName?: string): Promise<VirtualMachine[]>;
  getVirtualMachine(
    subscriptionId: string,
    resourceGroupName: string,
    vmName: string
  ): Promise<VirtualMachine>;
  getVirtualMachineInstanceView(
    subscriptionId: string,
    resourceGroupName: string,
    vmName: string
  ): Promise<VirtualMachineInstanceView>;
  startVirtualMachine(
    subscriptionId: string,
    resourceGroupName: string,
    vmName: string
  ): Promise<void>;
  stopVirtualMachine(
    subscriptionId: string,
    resourceGroupName: string,
    vmName: string
  ): Promise<void>;
  restartVirtualMachine(
    subscriptionId: string,
    resourceGroupName: string,
    vmName: string
  ): Promise<void>;
  deallocateVirtualMachine(
    subscriptionId: string,
    resourceGroupName: string,
    vmName: string
  ): Promise<void>;

  // Web Apps (App Service)
  listWebApps(subscriptionId: string, resourceGroupName?: string): Promise<WebApp[]>;
  getWebApp(subscriptionId: string, resourceGroupName: string, siteName: string): Promise<WebApp>;
  startWebApp(subscriptionId: string, resourceGroupName: string, siteName: string): Promise<void>;
  stopWebApp(subscriptionId: string, resourceGroupName: string, siteName: string): Promise<void>;
  restartWebApp(subscriptionId: string, resourceGroupName: string, siteName: string): Promise<void>;
  listWebAppSlots(
    subscriptionId: string,
    resourceGroupName: string,
    siteName: string
  ): Promise<WebApp[]>;

  // Storage Accounts
  listStorageAccounts(subscriptionId: string, resourceGroupName?: string): Promise<StorageAccount[]>;
  getStorageAccount(
    subscriptionId: string,
    resourceGroupName: string,
    accountName: string
  ): Promise<StorageAccount>;
  listStorageAccountKeys(
    subscriptionId: string,
    resourceGroupName: string,
    accountName: string
  ): Promise<StorageAccountKeys>;
  regenerateStorageAccountKey(
    subscriptionId: string,
    resourceGroupName: string,
    accountName: string,
    keyName: string
  ): Promise<StorageAccountKeys>;

  // Azure Functions
  listFunctionApps(subscriptionId: string, resourceGroupName?: string): Promise<WebApp[]>;
  getFunctionApp(
    subscriptionId: string,
    resourceGroupName: string,
    functionAppName: string
  ): Promise<WebApp>;
  listFunctions(
    subscriptionId: string,
    resourceGroupName: string,
    functionAppName: string
  ): Promise<FunctionEnvelope[]>;
  getFunction(
    subscriptionId: string,
    resourceGroupName: string,
    functionAppName: string,
    functionName: string
  ): Promise<FunctionEnvelope>;

  // Cosmos DB
  listCosmosDBAccounts(
    subscriptionId: string,
    resourceGroupName?: string
  ): Promise<CosmosDBAccount[]>;
  getCosmosDBAccount(
    subscriptionId: string,
    resourceGroupName: string,
    accountName: string
  ): Promise<CosmosDBAccount>;
  listCosmosDBKeys(
    subscriptionId: string,
    resourceGroupName: string,
    accountName: string
  ): Promise<CosmosDBKeys>;

  // Azure SQL
  listSqlServers(subscriptionId: string, resourceGroupName?: string): Promise<SqlServer[]>;
  getSqlServer(
    subscriptionId: string,
    resourceGroupName: string,
    serverName: string
  ): Promise<SqlServer>;
  listSqlDatabases(
    subscriptionId: string,
    resourceGroupName: string,
    serverName: string
  ): Promise<SqlDatabase[]>;
  getSqlDatabase(
    subscriptionId: string,
    resourceGroupName: string,
    serverName: string,
    databaseName: string
  ): Promise<SqlDatabase>;

  // Key Vault
  listKeyVaults(subscriptionId: string, resourceGroupName?: string): Promise<KeyVault[]>;
  getKeyVault(
    subscriptionId: string,
    resourceGroupName: string,
    vaultName: string
  ): Promise<KeyVault>;

  // Container Instances
  listContainerGroups(
    subscriptionId: string,
    resourceGroupName?: string
  ): Promise<ContainerGroup[]>;
  getContainerGroup(
    subscriptionId: string,
    resourceGroupName: string,
    containerGroupName: string
  ): Promise<ContainerGroup>;
  startContainerGroup(
    subscriptionId: string,
    resourceGroupName: string,
    containerGroupName: string
  ): Promise<void>;
  stopContainerGroup(
    subscriptionId: string,
    resourceGroupName: string,
    containerGroupName: string
  ): Promise<void>;
  restartContainerGroup(
    subscriptionId: string,
    resourceGroupName: string,
    containerGroupName: string
  ): Promise<void>;
  getContainerLogs(
    subscriptionId: string,
    resourceGroupName: string,
    containerGroupName: string,
    containerName: string,
    tail?: number
  ): Promise<string>;

  // AKS (Azure Kubernetes Service)
  listManagedClusters(
    subscriptionId: string,
    resourceGroupName?: string
  ): Promise<ManagedCluster[]>;
  getManagedCluster(
    subscriptionId: string,
    resourceGroupName: string,
    clusterName: string
  ): Promise<ManagedCluster>;
  getManagedClusterCredentials(
    subscriptionId: string,
    resourceGroupName: string,
    clusterName: string
  ): Promise<{ kubeconfigs: Array<{ name: string; value: string }> }>;
  listAgentPools(
    subscriptionId: string,
    resourceGroupName: string,
    clusterName: string
  ): Promise<AgentPool[]>;
  getAgentPool(
    subscriptionId: string,
    resourceGroupName: string,
    clusterName: string,
    agentPoolName: string
  ): Promise<AgentPool>;
  startManagedCluster(
    subscriptionId: string,
    resourceGroupName: string,
    clusterName: string
  ): Promise<void>;
  stopManagedCluster(
    subscriptionId: string,
    resourceGroupName: string,
    clusterName: string
  ): Promise<void>;

  // DNS Zones
  listDnsZones(subscriptionId: string, resourceGroupName?: string): Promise<DnsZone[]>;
  getDnsZone(
    subscriptionId: string,
    resourceGroupName: string,
    zoneName: string
  ): Promise<DnsZone>;
  listDnsRecordSets(
    subscriptionId: string,
    resourceGroupName: string,
    zoneName: string,
    recordType?: string
  ): Promise<DnsRecordSet[]>;
  getDnsRecordSet(
    subscriptionId: string,
    resourceGroupName: string,
    zoneName: string,
    recordType: string,
    recordSetName: string
  ): Promise<DnsRecordSet>;
}

// =============================================================================
// Azure Client Implementation
// =============================================================================

class AzureClientImpl implements AzureClient {
  private credentials: TenantCredentials;

  constructor(credentials: TenantCredentials) {
    this.credentials = credentials;
  }

  // ===========================================================================
  // HTTP Request Helper
  // ===========================================================================

  private getAuthHeaders(): Record<string, string> {
    if (!this.credentials.accessToken) {
      throw new AuthenticationError(
        'No credentials provided. Include X-Azure-Access-Token header.'
      );
    }

    return {
      Authorization: `Bearer ${this.credentials.accessToken}`,
      'Content-Type': 'application/json',
    };
  }

  private async request<T>(endpoint: string, options: RequestInit = {}): Promise<T> {
    const url = `${AZURE_MANAGEMENT_URL}${endpoint}`;

    const response = await fetch(url, {
      ...options,
      headers: {
        ...this.getAuthHeaders(),
        ...(options.headers || {}),
      },
    });

    // Handle rate limiting
    if (response.status === 429) {
      const retryAfter = response.headers.get('Retry-After');
      throw new RateLimitError('Rate limit exceeded', retryAfter ? Number.parseInt(retryAfter, 10) : 60);
    }

    // Handle authentication errors
    if (response.status === 401 || response.status === 403) {
      throw new AuthenticationError('Authentication failed. Check your Azure credentials.');
    }

    // Handle other errors
    if (!response.ok) {
      const errorBody = await response.text();
      let message = `API error: ${response.status}`;
      try {
        const errorJson = JSON.parse(errorBody);
        message = errorJson.error?.message || errorJson.message || message;
      } catch {
        // Use default message
      }
      throw new AzureApiError(message, response.status);
    }

    // Handle 202 Accepted (async operations) and 204 No Content
    if (response.status === 202 || response.status === 204) {
      return undefined as T;
    }

    return response.json() as Promise<T>;
  }

  private async requestAllPages<T>(endpoint: string): Promise<T[]> {
    const results: T[] = [];
    let nextLink: string | undefined = endpoint;

    while (nextLink) {
      const currentUrl: string = nextLink.startsWith('http')
        ? nextLink.replace(AZURE_MANAGEMENT_URL, '')
        : nextLink;

      const pageResponse: PaginatedResponse<T> = await this.request<PaginatedResponse<T>>(currentUrl);
      results.push(...pageResponse.value);
      nextLink = pageResponse.nextLink;
    }

    return results;
  }

  // ===========================================================================
  // Connection
  // ===========================================================================

  async testConnection(): Promise<{ connected: boolean; message: string }> {
    try {
      const subscriptions = await this.listSubscriptions();
      return {
        connected: true,
        message: `Successfully connected. Found ${subscriptions.length} subscription(s).`,
      };
    } catch (error) {
      return {
        connected: false,
        message: error instanceof Error ? error.message : 'Connection failed',
      };
    }
  }

  // ===========================================================================
  // Subscriptions
  // ===========================================================================

  async listSubscriptions(): Promise<Subscription[]> {
    return this.requestAllPages<Subscription>(
      `/subscriptions?api-version=${API_VERSIONS.subscriptions}`
    );
  }

  async getSubscription(subscriptionId: string): Promise<Subscription> {
    return this.request<Subscription>(
      `/subscriptions/${subscriptionId}?api-version=${API_VERSIONS.subscriptions}`
    );
  }

  async listLocations(subscriptionId: string): Promise<Location[]> {
    const response = await this.request<PaginatedResponse<Location>>(
      `/subscriptions/${subscriptionId}/locations?api-version=${API_VERSIONS.subscriptions}`
    );
    return response.value;
  }

  // ===========================================================================
  // Resource Groups
  // ===========================================================================

  async listResourceGroups(subscriptionId: string): Promise<ResourceGroup[]> {
    return this.requestAllPages<ResourceGroup>(
      `/subscriptions/${subscriptionId}/resourcegroups?api-version=${API_VERSIONS.resources}`
    );
  }

  async getResourceGroup(subscriptionId: string, resourceGroupName: string): Promise<ResourceGroup> {
    return this.request<ResourceGroup>(
      `/subscriptions/${subscriptionId}/resourcegroups/${resourceGroupName}?api-version=${API_VERSIONS.resources}`
    );
  }

  async createResourceGroup(
    subscriptionId: string,
    resourceGroupName: string,
    location: string,
    tags?: Record<string, string>
  ): Promise<ResourceGroup> {
    return this.request<ResourceGroup>(
      `/subscriptions/${subscriptionId}/resourcegroups/${resourceGroupName}?api-version=${API_VERSIONS.resources}`,
      {
        method: 'PUT',
        body: JSON.stringify({ location, tags }),
      }
    );
  }

  async deleteResourceGroup(subscriptionId: string, resourceGroupName: string): Promise<void> {
    await this.request<void>(
      `/subscriptions/${subscriptionId}/resourcegroups/${resourceGroupName}?api-version=${API_VERSIONS.resources}`,
      { method: 'DELETE' }
    );
  }

  // ===========================================================================
  // Virtual Machines
  // ===========================================================================

  async listVirtualMachines(
    subscriptionId: string,
    resourceGroupName?: string
  ): Promise<VirtualMachine[]> {
    const endpoint = resourceGroupName
      ? `/subscriptions/${subscriptionId}/resourceGroups/${resourceGroupName}/providers/Microsoft.Compute/virtualMachines?api-version=${API_VERSIONS.compute}`
      : `/subscriptions/${subscriptionId}/providers/Microsoft.Compute/virtualMachines?api-version=${API_VERSIONS.compute}`;
    return this.requestAllPages<VirtualMachine>(endpoint);
  }

  async getVirtualMachine(
    subscriptionId: string,
    resourceGroupName: string,
    vmName: string
  ): Promise<VirtualMachine> {
    return this.request<VirtualMachine>(
      `/subscriptions/${subscriptionId}/resourceGroups/${resourceGroupName}/providers/Microsoft.Compute/virtualMachines/${vmName}?api-version=${API_VERSIONS.compute}`
    );
  }

  async getVirtualMachineInstanceView(
    subscriptionId: string,
    resourceGroupName: string,
    vmName: string
  ): Promise<VirtualMachineInstanceView> {
    return this.request<VirtualMachineInstanceView>(
      `/subscriptions/${subscriptionId}/resourceGroups/${resourceGroupName}/providers/Microsoft.Compute/virtualMachines/${vmName}/instanceView?api-version=${API_VERSIONS.compute}`
    );
  }

  async startVirtualMachine(
    subscriptionId: string,
    resourceGroupName: string,
    vmName: string
  ): Promise<void> {
    await this.request<void>(
      `/subscriptions/${subscriptionId}/resourceGroups/${resourceGroupName}/providers/Microsoft.Compute/virtualMachines/${vmName}/start?api-version=${API_VERSIONS.compute}`,
      { method: 'POST' }
    );
  }

  async stopVirtualMachine(
    subscriptionId: string,
    resourceGroupName: string,
    vmName: string
  ): Promise<void> {
    await this.request<void>(
      `/subscriptions/${subscriptionId}/resourceGroups/${resourceGroupName}/providers/Microsoft.Compute/virtualMachines/${vmName}/powerOff?api-version=${API_VERSIONS.compute}`,
      { method: 'POST' }
    );
  }

  async restartVirtualMachine(
    subscriptionId: string,
    resourceGroupName: string,
    vmName: string
  ): Promise<void> {
    await this.request<void>(
      `/subscriptions/${subscriptionId}/resourceGroups/${resourceGroupName}/providers/Microsoft.Compute/virtualMachines/${vmName}/restart?api-version=${API_VERSIONS.compute}`,
      { method: 'POST' }
    );
  }

  async deallocateVirtualMachine(
    subscriptionId: string,
    resourceGroupName: string,
    vmName: string
  ): Promise<void> {
    await this.request<void>(
      `/subscriptions/${subscriptionId}/resourceGroups/${resourceGroupName}/providers/Microsoft.Compute/virtualMachines/${vmName}/deallocate?api-version=${API_VERSIONS.compute}`,
      { method: 'POST' }
    );
  }

  // ===========================================================================
  // Web Apps (App Service)
  // ===========================================================================

  async listWebApps(subscriptionId: string, resourceGroupName?: string): Promise<WebApp[]> {
    const endpoint = resourceGroupName
      ? `/subscriptions/${subscriptionId}/resourceGroups/${resourceGroupName}/providers/Microsoft.Web/sites?api-version=${API_VERSIONS.web}`
      : `/subscriptions/${subscriptionId}/providers/Microsoft.Web/sites?api-version=${API_VERSIONS.web}`;
    return this.requestAllPages<WebApp>(endpoint);
  }

  async getWebApp(
    subscriptionId: string,
    resourceGroupName: string,
    siteName: string
  ): Promise<WebApp> {
    return this.request<WebApp>(
      `/subscriptions/${subscriptionId}/resourceGroups/${resourceGroupName}/providers/Microsoft.Web/sites/${siteName}?api-version=${API_VERSIONS.web}`
    );
  }

  async startWebApp(
    subscriptionId: string,
    resourceGroupName: string,
    siteName: string
  ): Promise<void> {
    await this.request<void>(
      `/subscriptions/${subscriptionId}/resourceGroups/${resourceGroupName}/providers/Microsoft.Web/sites/${siteName}/start?api-version=${API_VERSIONS.web}`,
      { method: 'POST' }
    );
  }

  async stopWebApp(
    subscriptionId: string,
    resourceGroupName: string,
    siteName: string
  ): Promise<void> {
    await this.request<void>(
      `/subscriptions/${subscriptionId}/resourceGroups/${resourceGroupName}/providers/Microsoft.Web/sites/${siteName}/stop?api-version=${API_VERSIONS.web}`,
      { method: 'POST' }
    );
  }

  async restartWebApp(
    subscriptionId: string,
    resourceGroupName: string,
    siteName: string
  ): Promise<void> {
    await this.request<void>(
      `/subscriptions/${subscriptionId}/resourceGroups/${resourceGroupName}/providers/Microsoft.Web/sites/${siteName}/restart?api-version=${API_VERSIONS.web}`,
      { method: 'POST' }
    );
  }

  async listWebAppSlots(
    subscriptionId: string,
    resourceGroupName: string,
    siteName: string
  ): Promise<WebApp[]> {
    return this.requestAllPages<WebApp>(
      `/subscriptions/${subscriptionId}/resourceGroups/${resourceGroupName}/providers/Microsoft.Web/sites/${siteName}/slots?api-version=${API_VERSIONS.web}`
    );
  }

  // ===========================================================================
  // Storage Accounts
  // ===========================================================================

  async listStorageAccounts(
    subscriptionId: string,
    resourceGroupName?: string
  ): Promise<StorageAccount[]> {
    const endpoint = resourceGroupName
      ? `/subscriptions/${subscriptionId}/resourceGroups/${resourceGroupName}/providers/Microsoft.Storage/storageAccounts?api-version=${API_VERSIONS.storage}`
      : `/subscriptions/${subscriptionId}/providers/Microsoft.Storage/storageAccounts?api-version=${API_VERSIONS.storage}`;
    return this.requestAllPages<StorageAccount>(endpoint);
  }

  async getStorageAccount(
    subscriptionId: string,
    resourceGroupName: string,
    accountName: string
  ): Promise<StorageAccount> {
    return this.request<StorageAccount>(
      `/subscriptions/${subscriptionId}/resourceGroups/${resourceGroupName}/providers/Microsoft.Storage/storageAccounts/${accountName}?api-version=${API_VERSIONS.storage}`
    );
  }

  async listStorageAccountKeys(
    subscriptionId: string,
    resourceGroupName: string,
    accountName: string
  ): Promise<StorageAccountKeys> {
    return this.request<StorageAccountKeys>(
      `/subscriptions/${subscriptionId}/resourceGroups/${resourceGroupName}/providers/Microsoft.Storage/storageAccounts/${accountName}/listKeys?api-version=${API_VERSIONS.storage}`,
      { method: 'POST' }
    );
  }

  async regenerateStorageAccountKey(
    subscriptionId: string,
    resourceGroupName: string,
    accountName: string,
    keyName: string
  ): Promise<StorageAccountKeys> {
    return this.request<StorageAccountKeys>(
      `/subscriptions/${subscriptionId}/resourceGroups/${resourceGroupName}/providers/Microsoft.Storage/storageAccounts/${accountName}/regenerateKey?api-version=${API_VERSIONS.storage}`,
      {
        method: 'POST',
        body: JSON.stringify({ keyName }),
      }
    );
  }

  // ===========================================================================
  // Azure Functions
  // ===========================================================================

  async listFunctionApps(subscriptionId: string, resourceGroupName?: string): Promise<WebApp[]> {
    const allApps = await this.listWebApps(subscriptionId, resourceGroupName);
    return allApps.filter((app) => app.kind?.includes('functionapp'));
  }

  async getFunctionApp(
    subscriptionId: string,
    resourceGroupName: string,
    functionAppName: string
  ): Promise<WebApp> {
    return this.getWebApp(subscriptionId, resourceGroupName, functionAppName);
  }

  async listFunctions(
    subscriptionId: string,
    resourceGroupName: string,
    functionAppName: string
  ): Promise<FunctionEnvelope[]> {
    return this.requestAllPages<FunctionEnvelope>(
      `/subscriptions/${subscriptionId}/resourceGroups/${resourceGroupName}/providers/Microsoft.Web/sites/${functionAppName}/functions?api-version=${API_VERSIONS.web}`
    );
  }

  async getFunction(
    subscriptionId: string,
    resourceGroupName: string,
    functionAppName: string,
    functionName: string
  ): Promise<FunctionEnvelope> {
    return this.request<FunctionEnvelope>(
      `/subscriptions/${subscriptionId}/resourceGroups/${resourceGroupName}/providers/Microsoft.Web/sites/${functionAppName}/functions/${functionName}?api-version=${API_VERSIONS.web}`
    );
  }

  // ===========================================================================
  // Cosmos DB
  // ===========================================================================

  async listCosmosDBAccounts(
    subscriptionId: string,
    resourceGroupName?: string
  ): Promise<CosmosDBAccount[]> {
    const endpoint = resourceGroupName
      ? `/subscriptions/${subscriptionId}/resourceGroups/${resourceGroupName}/providers/Microsoft.DocumentDB/databaseAccounts?api-version=${API_VERSIONS.cosmosDb}`
      : `/subscriptions/${subscriptionId}/providers/Microsoft.DocumentDB/databaseAccounts?api-version=${API_VERSIONS.cosmosDb}`;
    return this.requestAllPages<CosmosDBAccount>(endpoint);
  }

  async getCosmosDBAccount(
    subscriptionId: string,
    resourceGroupName: string,
    accountName: string
  ): Promise<CosmosDBAccount> {
    return this.request<CosmosDBAccount>(
      `/subscriptions/${subscriptionId}/resourceGroups/${resourceGroupName}/providers/Microsoft.DocumentDB/databaseAccounts/${accountName}?api-version=${API_VERSIONS.cosmosDb}`
    );
  }

  async listCosmosDBKeys(
    subscriptionId: string,
    resourceGroupName: string,
    accountName: string
  ): Promise<CosmosDBKeys> {
    return this.request<CosmosDBKeys>(
      `/subscriptions/${subscriptionId}/resourceGroups/${resourceGroupName}/providers/Microsoft.DocumentDB/databaseAccounts/${accountName}/listKeys?api-version=${API_VERSIONS.cosmosDb}`,
      { method: 'POST' }
    );
  }

  // ===========================================================================
  // Azure SQL
  // ===========================================================================

  async listSqlServers(subscriptionId: string, resourceGroupName?: string): Promise<SqlServer[]> {
    const endpoint = resourceGroupName
      ? `/subscriptions/${subscriptionId}/resourceGroups/${resourceGroupName}/providers/Microsoft.Sql/servers?api-version=${API_VERSIONS.sql}`
      : `/subscriptions/${subscriptionId}/providers/Microsoft.Sql/servers?api-version=${API_VERSIONS.sql}`;
    return this.requestAllPages<SqlServer>(endpoint);
  }

  async getSqlServer(
    subscriptionId: string,
    resourceGroupName: string,
    serverName: string
  ): Promise<SqlServer> {
    return this.request<SqlServer>(
      `/subscriptions/${subscriptionId}/resourceGroups/${resourceGroupName}/providers/Microsoft.Sql/servers/${serverName}?api-version=${API_VERSIONS.sql}`
    );
  }

  async listSqlDatabases(
    subscriptionId: string,
    resourceGroupName: string,
    serverName: string
  ): Promise<SqlDatabase[]> {
    return this.requestAllPages<SqlDatabase>(
      `/subscriptions/${subscriptionId}/resourceGroups/${resourceGroupName}/providers/Microsoft.Sql/servers/${serverName}/databases?api-version=${API_VERSIONS.sql}`
    );
  }

  async getSqlDatabase(
    subscriptionId: string,
    resourceGroupName: string,
    serverName: string,
    databaseName: string
  ): Promise<SqlDatabase> {
    return this.request<SqlDatabase>(
      `/subscriptions/${subscriptionId}/resourceGroups/${resourceGroupName}/providers/Microsoft.Sql/servers/${serverName}/databases/${databaseName}?api-version=${API_VERSIONS.sql}`
    );
  }

  // ===========================================================================
  // Key Vault
  // ===========================================================================

  async listKeyVaults(subscriptionId: string, resourceGroupName?: string): Promise<KeyVault[]> {
    const endpoint = resourceGroupName
      ? `/subscriptions/${subscriptionId}/resourceGroups/${resourceGroupName}/providers/Microsoft.KeyVault/vaults?api-version=${API_VERSIONS.keyVault}`
      : `/subscriptions/${subscriptionId}/providers/Microsoft.KeyVault/vaults?api-version=${API_VERSIONS.keyVault}`;
    return this.requestAllPages<KeyVault>(endpoint);
  }

  async getKeyVault(
    subscriptionId: string,
    resourceGroupName: string,
    vaultName: string
  ): Promise<KeyVault> {
    return this.request<KeyVault>(
      `/subscriptions/${subscriptionId}/resourceGroups/${resourceGroupName}/providers/Microsoft.KeyVault/vaults/${vaultName}?api-version=${API_VERSIONS.keyVault}`
    );
  }

  // ===========================================================================
  // Container Instances
  // ===========================================================================

  async listContainerGroups(
    subscriptionId: string,
    resourceGroupName?: string
  ): Promise<ContainerGroup[]> {
    const endpoint = resourceGroupName
      ? `/subscriptions/${subscriptionId}/resourceGroups/${resourceGroupName}/providers/Microsoft.ContainerInstance/containerGroups?api-version=${API_VERSIONS.containerInstance}`
      : `/subscriptions/${subscriptionId}/providers/Microsoft.ContainerInstance/containerGroups?api-version=${API_VERSIONS.containerInstance}`;
    return this.requestAllPages<ContainerGroup>(endpoint);
  }

  async getContainerGroup(
    subscriptionId: string,
    resourceGroupName: string,
    containerGroupName: string
  ): Promise<ContainerGroup> {
    return this.request<ContainerGroup>(
      `/subscriptions/${subscriptionId}/resourceGroups/${resourceGroupName}/providers/Microsoft.ContainerInstance/containerGroups/${containerGroupName}?api-version=${API_VERSIONS.containerInstance}`
    );
  }

  async startContainerGroup(
    subscriptionId: string,
    resourceGroupName: string,
    containerGroupName: string
  ): Promise<void> {
    await this.request<void>(
      `/subscriptions/${subscriptionId}/resourceGroups/${resourceGroupName}/providers/Microsoft.ContainerInstance/containerGroups/${containerGroupName}/start?api-version=${API_VERSIONS.containerInstance}`,
      { method: 'POST' }
    );
  }

  async stopContainerGroup(
    subscriptionId: string,
    resourceGroupName: string,
    containerGroupName: string
  ): Promise<void> {
    await this.request<void>(
      `/subscriptions/${subscriptionId}/resourceGroups/${resourceGroupName}/providers/Microsoft.ContainerInstance/containerGroups/${containerGroupName}/stop?api-version=${API_VERSIONS.containerInstance}`,
      { method: 'POST' }
    );
  }

  async restartContainerGroup(
    subscriptionId: string,
    resourceGroupName: string,
    containerGroupName: string
  ): Promise<void> {
    await this.request<void>(
      `/subscriptions/${subscriptionId}/resourceGroups/${resourceGroupName}/providers/Microsoft.ContainerInstance/containerGroups/${containerGroupName}/restart?api-version=${API_VERSIONS.containerInstance}`,
      { method: 'POST' }
    );
  }

  async getContainerLogs(
    subscriptionId: string,
    resourceGroupName: string,
    containerGroupName: string,
    containerName: string,
    tail?: number
  ): Promise<string> {
    const queryParams = tail ? `&tail=${tail}` : '';
    const response = await this.request<{ content: string }>(
      `/subscriptions/${subscriptionId}/resourceGroups/${resourceGroupName}/providers/Microsoft.ContainerInstance/containerGroups/${containerGroupName}/containers/${containerName}/logs?api-version=${API_VERSIONS.containerInstance}${queryParams}`
    );
    return response.content;
  }

  // ===========================================================================
  // AKS (Azure Kubernetes Service)
  // ===========================================================================

  async listManagedClusters(
    subscriptionId: string,
    resourceGroupName?: string
  ): Promise<ManagedCluster[]> {
    const endpoint = resourceGroupName
      ? `/subscriptions/${subscriptionId}/resourceGroups/${resourceGroupName}/providers/Microsoft.ContainerService/managedClusters?api-version=${API_VERSIONS.aks}`
      : `/subscriptions/${subscriptionId}/providers/Microsoft.ContainerService/managedClusters?api-version=${API_VERSIONS.aks}`;
    return this.requestAllPages<ManagedCluster>(endpoint);
  }

  async getManagedCluster(
    subscriptionId: string,
    resourceGroupName: string,
    clusterName: string
  ): Promise<ManagedCluster> {
    return this.request<ManagedCluster>(
      `/subscriptions/${subscriptionId}/resourceGroups/${resourceGroupName}/providers/Microsoft.ContainerService/managedClusters/${clusterName}?api-version=${API_VERSIONS.aks}`
    );
  }

  async getManagedClusterCredentials(
    subscriptionId: string,
    resourceGroupName: string,
    clusterName: string
  ): Promise<{ kubeconfigs: Array<{ name: string; value: string }> }> {
    return this.request<{ kubeconfigs: Array<{ name: string; value: string }> }>(
      `/subscriptions/${subscriptionId}/resourceGroups/${resourceGroupName}/providers/Microsoft.ContainerService/managedClusters/${clusterName}/listClusterAdminCredential?api-version=${API_VERSIONS.aks}`,
      { method: 'POST' }
    );
  }

  async listAgentPools(
    subscriptionId: string,
    resourceGroupName: string,
    clusterName: string
  ): Promise<AgentPool[]> {
    return this.requestAllPages<AgentPool>(
      `/subscriptions/${subscriptionId}/resourceGroups/${resourceGroupName}/providers/Microsoft.ContainerService/managedClusters/${clusterName}/agentPools?api-version=${API_VERSIONS.aks}`
    );
  }

  async getAgentPool(
    subscriptionId: string,
    resourceGroupName: string,
    clusterName: string,
    agentPoolName: string
  ): Promise<AgentPool> {
    return this.request<AgentPool>(
      `/subscriptions/${subscriptionId}/resourceGroups/${resourceGroupName}/providers/Microsoft.ContainerService/managedClusters/${clusterName}/agentPools/${agentPoolName}?api-version=${API_VERSIONS.aks}`
    );
  }

  async startManagedCluster(
    subscriptionId: string,
    resourceGroupName: string,
    clusterName: string
  ): Promise<void> {
    await this.request<void>(
      `/subscriptions/${subscriptionId}/resourceGroups/${resourceGroupName}/providers/Microsoft.ContainerService/managedClusters/${clusterName}/start?api-version=${API_VERSIONS.aks}`,
      { method: 'POST' }
    );
  }

  async stopManagedCluster(
    subscriptionId: string,
    resourceGroupName: string,
    clusterName: string
  ): Promise<void> {
    await this.request<void>(
      `/subscriptions/${subscriptionId}/resourceGroups/${resourceGroupName}/providers/Microsoft.ContainerService/managedClusters/${clusterName}/stop?api-version=${API_VERSIONS.aks}`,
      { method: 'POST' }
    );
  }

  // ===========================================================================
  // DNS Zones
  // ===========================================================================

  async listDnsZones(subscriptionId: string, resourceGroupName?: string): Promise<DnsZone[]> {
    const endpoint = resourceGroupName
      ? `/subscriptions/${subscriptionId}/resourceGroups/${resourceGroupName}/providers/Microsoft.Network/dnsZones?api-version=${API_VERSIONS.dns}`
      : `/subscriptions/${subscriptionId}/providers/Microsoft.Network/dnsZones?api-version=${API_VERSIONS.dns}`;
    return this.requestAllPages<DnsZone>(endpoint);
  }

  async getDnsZone(
    subscriptionId: string,
    resourceGroupName: string,
    zoneName: string
  ): Promise<DnsZone> {
    return this.request<DnsZone>(
      `/subscriptions/${subscriptionId}/resourceGroups/${resourceGroupName}/providers/Microsoft.Network/dnsZones/${zoneName}?api-version=${API_VERSIONS.dns}`
    );
  }

  async listDnsRecordSets(
    subscriptionId: string,
    resourceGroupName: string,
    zoneName: string,
    recordType?: string
  ): Promise<DnsRecordSet[]> {
    const endpoint = recordType
      ? `/subscriptions/${subscriptionId}/resourceGroups/${resourceGroupName}/providers/Microsoft.Network/dnsZones/${zoneName}/${recordType}?api-version=${API_VERSIONS.dns}`
      : `/subscriptions/${subscriptionId}/resourceGroups/${resourceGroupName}/providers/Microsoft.Network/dnsZones/${zoneName}/recordsets?api-version=${API_VERSIONS.dns}`;
    return this.requestAllPages<DnsRecordSet>(endpoint);
  }

  async getDnsRecordSet(
    subscriptionId: string,
    resourceGroupName: string,
    zoneName: string,
    recordType: string,
    recordSetName: string
  ): Promise<DnsRecordSet> {
    return this.request<DnsRecordSet>(
      `/subscriptions/${subscriptionId}/resourceGroups/${resourceGroupName}/providers/Microsoft.Network/dnsZones/${zoneName}/${recordType}/${recordSetName}?api-version=${API_VERSIONS.dns}`
    );
  }
}

// =============================================================================
// Factory Function
// =============================================================================

/**
 * Create an Azure client instance with tenant-specific credentials.
 *
 * MULTI-TENANT: Each request provides its own credentials via headers,
 * allowing a single server deployment to serve multiple tenants.
 *
 * @param credentials - Tenant credentials parsed from request headers
 */
export function createAzureClient(credentials: TenantCredentials): AzureClient {
  return new AzureClientImpl(credentials);
}
