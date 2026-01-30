/**
 * Azure Resource Types
 *
 * Standard data structures for Azure resources.
 */

// =============================================================================
// Pagination
// =============================================================================

export interface PaginationParams {
  /** Number of items to return */
  top?: number;
  /** Skip token for pagination */
  skipToken?: string;
}

export interface PaginatedResponse<T> {
  /** Array of items */
  value: T[];
  /** Next page link */
  nextLink?: string;
}

// =============================================================================
// Subscription
// =============================================================================

export interface Subscription {
  id: string;
  subscriptionId: string;
  displayName: string;
  state: 'Enabled' | 'Disabled' | 'Warned' | 'PastDue' | 'Deleted';
  tenantId: string;
  subscriptionPolicies?: {
    locationPlacementId?: string;
    quotaId?: string;
    spendingLimit?: string;
  };
}

// =============================================================================
// Resource Group
// =============================================================================

export interface ResourceGroup {
  id: string;
  name: string;
  location: string;
  tags?: Record<string, string>;
  properties?: {
    provisioningState?: string;
  };
  managedBy?: string;
}

export interface ResourceGroupCreateInput {
  location: string;
  tags?: Record<string, string>;
}

// =============================================================================
// Virtual Machine
// =============================================================================

export interface VirtualMachine {
  id: string;
  name: string;
  type: string;
  location: string;
  tags?: Record<string, string>;
  properties?: {
    vmId?: string;
    hardwareProfile?: {
      vmSize?: string;
    };
    storageProfile?: {
      imageReference?: {
        publisher?: string;
        offer?: string;
        sku?: string;
        version?: string;
      };
      osDisk?: {
        osType?: string;
        name?: string;
        diskSizeGB?: number;
      };
    };
    osProfile?: {
      computerName?: string;
      adminUsername?: string;
    };
    networkProfile?: {
      networkInterfaces?: Array<{
        id: string;
      }>;
    };
    provisioningState?: string;
  };
}

export interface VirtualMachineInstanceView {
  vmAgent?: {
    vmAgentVersion?: string;
    statuses?: Array<{
      code?: string;
      displayStatus?: string;
    }>;
  };
  disks?: Array<{
    name?: string;
    statuses?: Array<{
      code?: string;
      displayStatus?: string;
    }>;
  }>;
  statuses?: Array<{
    code?: string;
    level?: string;
    displayStatus?: string;
    time?: string;
  }>;
}

// =============================================================================
// Web App (App Service)
// =============================================================================

export interface WebApp {
  id: string;
  name: string;
  type: string;
  location: string;
  tags?: Record<string, string>;
  kind?: string;
  properties?: {
    state?: string;
    hostNames?: string[];
    repositorySiteName?: string;
    usageState?: string;
    enabled?: boolean;
    serverFarmId?: string;
    reserved?: boolean;
    lastModifiedTimeUtc?: string;
    siteConfig?: {
      numberOfWorkers?: number;
      linuxFxVersion?: string;
      windowsFxVersion?: string;
      appSettings?: Array<{
        name: string;
        value: string;
      }>;
    };
    trafficManagerHostNames?: string[];
    httpsOnly?: boolean;
    defaultHostName?: string;
  };
}

export interface AppServicePlan {
  id: string;
  name: string;
  type: string;
  location: string;
  tags?: Record<string, string>;
  kind?: string;
  sku?: {
    name?: string;
    tier?: string;
    size?: string;
    family?: string;
    capacity?: number;
  };
  properties?: {
    status?: string;
    numberOfSites?: number;
    numberOfWorkers?: number;
    currentNumberOfWorkers?: number;
    maximumNumberOfWorkers?: number;
  };
}

// =============================================================================
// Storage Account
// =============================================================================

export interface StorageAccount {
  id: string;
  name: string;
  type: string;
  location: string;
  tags?: Record<string, string>;
  kind?: string;
  sku?: {
    name?: string;
    tier?: string;
  };
  properties?: {
    provisioningState?: string;
    creationTime?: string;
    primaryEndpoints?: {
      blob?: string;
      queue?: string;
      table?: string;
      file?: string;
      web?: string;
      dfs?: string;
    };
    primaryLocation?: string;
    statusOfPrimary?: string;
    supportsHttpsTrafficOnly?: boolean;
    encryption?: {
      services?: {
        blob?: { enabled: boolean };
        file?: { enabled: boolean };
        table?: { enabled: boolean };
        queue?: { enabled: boolean };
      };
    };
    accessTier?: string;
  };
}

export interface StorageAccountKeys {
  keys: Array<{
    keyName: string;
    value: string;
    permissions: string;
  }>;
}

// =============================================================================
// Azure Functions
// =============================================================================

export interface FunctionApp extends WebApp {
  kind?: 'functionapp' | 'functionapp,linux';
}

export interface FunctionEnvelope {
  id: string;
  name: string;
  type: string;
  properties?: {
    name?: string;
    function_app_id?: string;
    script_root_path_href?: string;
    script_href?: string;
    config_href?: string;
    secrets_file_href?: string;
    href?: string;
    config?: Record<string, unknown>;
    files?: Record<string, string>;
    test_data?: string;
    invoke_url_template?: string;
    language?: string;
    isDisabled?: boolean;
  };
}

// =============================================================================
// Cosmos DB
// =============================================================================

export interface CosmosDBAccount {
  id: string;
  name: string;
  type: string;
  location: string;
  tags?: Record<string, string>;
  kind?: string;
  properties?: {
    provisioningState?: string;
    documentEndpoint?: string;
    databaseAccountOfferType?: string;
    consistencyPolicy?: {
      defaultConsistencyLevel?: string;
      maxStalenessPrefix?: number;
      maxIntervalInSeconds?: number;
    };
    locations?: Array<{
      id?: string;
      locationName?: string;
      documentEndpoint?: string;
      provisioningState?: string;
      failoverPriority?: number;
      isZoneRedundant?: boolean;
    }>;
    readLocations?: Array<{
      id?: string;
      locationName?: string;
      documentEndpoint?: string;
    }>;
    writeLocations?: Array<{
      id?: string;
      locationName?: string;
      documentEndpoint?: string;
    }>;
    enableMultipleWriteLocations?: boolean;
    enableAutomaticFailover?: boolean;
  };
}

export interface CosmosDBKeys {
  primaryMasterKey?: string;
  secondaryMasterKey?: string;
  primaryReadonlyMasterKey?: string;
  secondaryReadonlyMasterKey?: string;
}

// =============================================================================
// Azure SQL
// =============================================================================

export interface SqlServer {
  id: string;
  name: string;
  type: string;
  location: string;
  tags?: Record<string, string>;
  kind?: string;
  properties?: {
    administratorLogin?: string;
    version?: string;
    state?: string;
    fullyQualifiedDomainName?: string;
    privateEndpointConnections?: Array<{
      id: string;
      properties?: {
        privateEndpoint?: { id: string };
        privateLinkServiceConnectionState?: {
          status?: string;
          description?: string;
        };
        provisioningState?: string;
      };
    }>;
    minimalTlsVersion?: string;
    publicNetworkAccess?: string;
  };
}

export interface SqlDatabase {
  id: string;
  name: string;
  type: string;
  location: string;
  tags?: Record<string, string>;
  kind?: string;
  sku?: {
    name?: string;
    tier?: string;
    capacity?: number;
  };
  properties?: {
    collation?: string;
    maxSizeBytes?: number;
    status?: string;
    databaseId?: string;
    creationDate?: string;
    currentServiceObjectiveName?: string;
    defaultSecondaryLocation?: string;
    catalogCollation?: string;
    zoneRedundant?: boolean;
    licenseType?: string;
    readScale?: string;
    currentBackupStorageRedundancy?: string;
    requestedBackupStorageRedundancy?: string;
    earliestRestoreDate?: string;
  };
}

// =============================================================================
// Key Vault
// =============================================================================

export interface KeyVault {
  id: string;
  name: string;
  type: string;
  location: string;
  tags?: Record<string, string>;
  properties?: {
    tenantId?: string;
    sku?: {
      family?: string;
      name?: string;
    };
    vaultUri?: string;
    enabledForDeployment?: boolean;
    enabledForDiskEncryption?: boolean;
    enabledForTemplateDeployment?: boolean;
    enableSoftDelete?: boolean;
    softDeleteRetentionInDays?: number;
    enableRbacAuthorization?: boolean;
    provisioningState?: string;
  };
}

export interface KeyVaultSecret {
  id: string;
  attributes?: {
    enabled?: boolean;
    created?: number;
    updated?: number;
    recoveryLevel?: string;
  };
  contentType?: string;
  tags?: Record<string, string>;
}

export interface KeyVaultKey {
  key?: {
    kid?: string;
    kty?: string;
    key_ops?: string[];
    n?: string;
    e?: string;
  };
  attributes?: {
    enabled?: boolean;
    created?: number;
    updated?: number;
    recoveryLevel?: string;
  };
  tags?: Record<string, string>;
}

// =============================================================================
// Container Instances
// =============================================================================

export interface ContainerGroup {
  id: string;
  name: string;
  type: string;
  location: string;
  tags?: Record<string, string>;
  properties?: {
    provisioningState?: string;
    containers?: Array<{
      name: string;
      properties?: {
        image?: string;
        command?: string[];
        ports?: Array<{
          protocol?: string;
          port?: number;
        }>;
        environmentVariables?: Array<{
          name: string;
          value?: string;
          secureValue?: string;
        }>;
        resources?: {
          requests?: {
            memoryInGB?: number;
            cpu?: number;
          };
          limits?: {
            memoryInGB?: number;
            cpu?: number;
          };
        };
        instanceView?: {
          restartCount?: number;
          currentState?: {
            state?: string;
            startTime?: string;
            exitCode?: number;
            finishTime?: string;
            detailStatus?: string;
          };
          previousState?: {
            state?: string;
            startTime?: string;
            exitCode?: number;
            finishTime?: string;
            detailStatus?: string;
          };
          events?: Array<{
            count?: number;
            firstTimestamp?: string;
            lastTimestamp?: string;
            name?: string;
            message?: string;
            type?: string;
          }>;
        };
      };
    }>;
    restartPolicy?: string;
    ipAddress?: {
      ports?: Array<{
        protocol?: string;
        port?: number;
      }>;
      type?: string;
      ip?: string;
      dnsNameLabel?: string;
      fqdn?: string;
    };
    osType?: string;
    instanceView?: {
      events?: Array<{
        count?: number;
        firstTimestamp?: string;
        lastTimestamp?: string;
        name?: string;
        message?: string;
        type?: string;
      }>;
      state?: string;
    };
  };
}

// =============================================================================
// AKS (Azure Kubernetes Service)
// =============================================================================

export interface ManagedCluster {
  id: string;
  name: string;
  type: string;
  location: string;
  tags?: Record<string, string>;
  sku?: {
    name?: string;
    tier?: string;
  };
  properties?: {
    provisioningState?: string;
    powerState?: {
      code?: string;
    };
    kubernetesVersion?: string;
    dnsPrefix?: string;
    fqdn?: string;
    agentPoolProfiles?: Array<{
      name?: string;
      count?: number;
      vmSize?: string;
      osDiskSizeGB?: number;
      osType?: string;
      mode?: string;
      type?: string;
      enableAutoScaling?: boolean;
      minCount?: number;
      maxCount?: number;
      provisioningState?: string;
      powerState?: {
        code?: string;
      };
    }>;
    linuxProfile?: {
      adminUsername?: string;
    };
    servicePrincipalProfile?: {
      clientId?: string;
    };
    nodeResourceGroup?: string;
    enableRBAC?: boolean;
    networkProfile?: {
      networkPlugin?: string;
      serviceCidr?: string;
      dnsServiceIP?: string;
      dockerBridgeCidr?: string;
    };
  };
}

export interface AgentPool {
  id: string;
  name: string;
  type: string;
  properties?: {
    count?: number;
    vmSize?: string;
    osDiskSizeGB?: number;
    osType?: string;
    mode?: string;
    type?: string;
    enableAutoScaling?: boolean;
    minCount?: number;
    maxCount?: number;
    provisioningState?: string;
    powerState?: {
      code?: string;
    };
    orchestratorVersion?: string;
    nodeLabels?: Record<string, string>;
    nodeTaints?: string[];
  };
}

// =============================================================================
// DNS Zones
// =============================================================================

export interface DnsZone {
  id: string;
  name: string;
  type: string;
  location: string;
  tags?: Record<string, string>;
  etag?: string;
  properties?: {
    maxNumberOfRecordSets?: number;
    numberOfRecordSets?: number;
    nameServers?: string[];
    zoneType?: string;
  };
}

export interface DnsRecordSet {
  id: string;
  name: string;
  type: string;
  etag?: string;
  properties?: {
    TTL?: number;
    fqdn?: string;
    ARecords?: Array<{ ipv4Address: string }>;
    AAAARecords?: Array<{ ipv6Address: string }>;
    MXRecords?: Array<{ preference: number; exchange: string }>;
    NSRecords?: Array<{ nsdname: string }>;
    PTRRecords?: Array<{ ptrdname: string }>;
    SRVRecords?: Array<{
      priority: number;
      weight: number;
      port: number;
      target: string;
    }>;
    TXTRecords?: Array<{ value: string[] }>;
    CNAMERecord?: { cname: string };
    SOARecord?: {
      host: string;
      email: string;
      serialNumber: number;
      refreshTime: number;
      retryTime: number;
      expireTime: number;
      minimumTTL: number;
    };
    CAARecords?: Array<{
      flags: number;
      tag: string;
      value: string;
    }>;
  };
}

// =============================================================================
// Location
// =============================================================================

export interface Location {
  id: string;
  name: string;
  displayName: string;
  regionalDisplayName?: string;
  metadata?: {
    regionType?: string;
    regionCategory?: string;
    geographyGroup?: string;
    longitude?: string;
    latitude?: string;
    physicalLocation?: string;
  };
}

// =============================================================================
// Generic Resource
// =============================================================================

export interface GenericResource {
  id: string;
  name: string;
  type: string;
  location?: string;
  tags?: Record<string, string>;
  kind?: string;
  managedBy?: string;
  sku?: {
    name?: string;
    tier?: string;
    size?: string;
    family?: string;
    capacity?: number;
  };
  plan?: {
    name?: string;
    publisher?: string;
    product?: string;
    promotionCode?: string;
  };
  properties?: Record<string, unknown>;
}
