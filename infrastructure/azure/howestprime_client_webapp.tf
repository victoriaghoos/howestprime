# Front-end webapp: maakt App Service Plan + Linux Web App voor de publieke Vue-client.
# Configureert Docker image/registry en app settings voor API-koppelingen.

# 1. Service Plan (Hosting)
# bepaalt de compute/prijslaag voor App Services (SKU, OS-type, schaalopties, locatie)
resource "azurerm_service_plan" "webapp" {
  name                = var.resource_names["azurerm_service_plan_webapp"]
  location            = azurerm_resource_group.howestprime.location
  resource_group_name = azurerm_resource_group.howestprime.name
  os_type             = "Linux"
  sku_name            = "F1"
}

# 2. Web App
# de daadwerkelijke App Service (de applicatie) die draait
resource "azurerm_linux_web_app" "client_webapp" {
  name                = var.resource_names["azurerm_linux_web_app_webapp"]
  location            = azurerm_resource_group.howestprime.location
  resource_group_name = azurerm_resource_group.howestprime.name
  service_plan_id     = azurerm_service_plan.webapp.id

  https_only = true

  site_config {
    always_on         = false
    minimum_tls_version = "1.2"
    
    # vertelt Azure welke container te draaien en waar die vandaan moet komen
    application_stack {
      docker_image_name   = "howestprime-client-webapp:latest"
      docker_registry_url = "https://hcr.technet.howest.be"
    }

    # browsers mogen cross-origin requests naar de webapp maken zonder origin-beperking
    cors {
      allowed_origins = ["*"]
    }
  }

  # WEBSITES_ENABLE_APP_SERVICE_STORAGE = false: Koppel geen permanente Azure Files netwerkschijf aan mijn container. web-app en microservices zijn stateless (Application Containers) en hoeven zelf geen bestanden permanent op te slaan

  app_settings = {
    "DOCKER_REGISTRY_URL" = "https://hcr.technet.howest.be"
    "WEBSITES_ENABLE_APP_SERVICE_STORAGE" = "false"
    "VITE_APP_TICKETING_API_URL" = "https://microservice-ticketing.blacksea-df2af2c2.francecentral.azurecontainerapps.io"
    "VITE_APP_MOVIES_BASE_API_URL" = "https://microservice-movies.blacksea-df2af2c2.francecentral.azurecontainerapps.io"
  }
}