# Gedeelde wide-resource: Azure Container Registry (ACR) voor Docker images.
# admin_enabled = false dwingt pushen via geautoriseerde identities en RBAC af.

resource "azurerm_container_registry" "howestprime" {
  name                = var.resource_names["azurerm_container_registry_howestprime"]
  resource_group_name = azurerm_resource_group.howestprime.name
  location            = azurerm_resource_group.howestprime.location
  sku                 = "Basic"
  admin_enabled       = false
}