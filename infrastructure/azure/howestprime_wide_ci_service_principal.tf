# Gedeelde wide-resource: CI/CD Service Principal voor GitHub Actions.
# Bevat secretrotatie (180 dagen) en kent enkel AcrPush + Contributor toe via RBAC.

# CI/CD Service Principal voor GitHub Actions
# wordt door pipelines gebruikt om images te pushen en deployments uit te voeren.

# 1. Applicatie-registratie in Entra ID voor GitHub Actions
resource "azuread_application" "github_ci_app" {
  display_name = "Terraform-GitHub-CI-App"
}

# 2. Automatische rotatie van het client secret (om de 180 dagen)
resource "time_rotating" "github_ci_app_password" {
  rotation_days = 180
}

# 3. Client secret voor de applicatie (te gebruiken in CI/CD secrets)
resource "azuread_application_password" "github_ci_app_password" {
  application_id = azuread_application.github_ci_app.id
  rotate_when_changed = {
    rotation = time_rotating.github_ci_app_password.id
  }
}

# 4. Service Principal op basis van de applicatie (effectieve identity in Azure)
resource "azuread_service_principal" "github_ci_app" {
  client_id = azuread_application.github_ci_app.client_id
  owners    = [var.service_principal_terraform_sp_id]
}

# 5. CI/CD-recht: AcrPush op de Container Registry: Nodig om Docker images naar ACR te pushen
resource "azurerm_role_assignment" "acr_push" {
  scope                = azurerm_container_registry.howestprime.id
  role_definition_name = "AcrPush"
  principal_id         = azuread_service_principal.github_ci_app.object_id
}

# 6. CI/CD-recht: Contributor op de Resource Group: nodig om nieuwe versies te deployen naar de infrastructuur in deze resource group
resource "azurerm_role_assignment" "rg_contributor" {
  scope                = azurerm_resource_group.howestprime.id
  role_definition_name = "Contributor"
  principal_id         = azuread_service_principal.github_ci_app.object_id
}