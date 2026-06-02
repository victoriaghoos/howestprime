# Gedeelde wide-resource: Log Analytics Workspace voor gecentraliseerde logs en monitoring.
# Nuttig voor observability van serverless workloads zoals Container Apps.

resource "azurerm_log_analytics_workspace" "howestprime" {
  name                = var.resource_names["azurerm_log_analytics_workspace_howestprime"]
  location            = var.location
  resource_group_name = azurerm_resource_group.howestprime.name
  sku                 = "PerGB2018"
  retention_in_days   = 30
}