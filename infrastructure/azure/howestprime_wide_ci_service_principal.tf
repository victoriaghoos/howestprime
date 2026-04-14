# 1. Applicatie in Entra ID voor GitHub
resource "azuread_application" "github_ci_app" {
  display_name = "Terraform-GitHub-CI-App"
}

# 2. Rotatie instellen
resource "time_rotating" "github_ci_app_password" {
  rotation_days = 180
}

# 3. Client secret voor de applicatie
resource "azuread_application_password" "github_ci_app_password" {
  application_id = azuread_application.github_ci_app.id
  rotate_when_changed = {
    rotation = time_rotating.github_ci_app_password.id
  }
}

# 4. Service Principal koppelen aan de applicatie
resource "azuread_service_principal" "github_ci_app" {
  client_id = azuread_application.github_ci_app.client_id
  owners    = [var.service_principal_terraform_sp_id]
}

# 5. Rechten: AcrPush op de Container Registry
resource "azurerm_role_assignment" "acr_push" {
  scope                = azurerm_container_registry.howestprime.id
  role_definition_name = "AcrPush"
  principal_id         = azuread_service_principal.github_ci_app.object_id
}

# 6. Rechten: Contributor op de Resource Group
resource "azurerm_role_assignment" "rg_contributor" {
  scope                = azurerm_resource_group.howestprime.id
  role_definition_name = "Contributor"
  principal_id         = azuread_service_principal.github_ci_app.object_id
}