# Gedeelde wide-resource: user-assigned managed identity voor veilige toegang tot Key Vault secrets.
# Microservices kunnen deze identity aannemen zonder eigen credentials te beheren.

# De Managed Identity (de identiteit die de microservices gaan aannemen)
resource "azurerm_user_assigned_identity" "keyvaultreader" {
  name                = var.resource_names["azurerm_user_assigned_identity_keyvaultreader"]
  location            = azurerm_resource_group.howestprime.location
  resource_group_name = azurerm_resource_group.howestprime.name
}

resource "azurerm_role_assignment" "keyvaultreader_secret_access" {
  scope                = azurerm_key_vault.howestprime.id
  role_definition_name = "Key Vault Secrets Officer"
  principal_id         = azurerm_user_assigned_identity.keyvaultreader.principal_id
  depends_on = [azurerm_key_vault.howestprime]
}