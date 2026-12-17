# Invulling van niet-gevoelige variabelen met concrete projectwaarden.
# Bevat o.a. locatie, resource_names en toegelaten IP-ranges.

location = "francecentral"

resource_names = {
  azurerm_resource_group_howestprime     = "howestprime-wide-p-arg"
  azurerm_key_vault_howestprime          = "howestprime-wide-p-kv-vm"
  azurerm_container_registry_howestprime = "howestprimewidepcrvm"
  cloudamqp_instance_howestprime         = "howestprime-wide-p-mb"
  azurerm_log_analytics_workspace_howestprime = "howestprime-wide-p-law"
  azurerm_container_app_environment_howestprime = "howestprime-wide-p-ace"
  azurerm_user_assigned_identity_keyvaultreader = "howestprime-wide-p-mi-keyvaultreader"
  azurerm_postgresql_flexible_server_movies = "howestprime-movies-p-psql-vm"
  azurerm_cosmosdb_account_ticketing        = "howestprime-ticketing-p-cosmos"
  azurerm_service_plan_backoffice    = "howestprime-backoffice-p-plan"
  azurerm_linux_web_app_backoffice   = "howestprime-backoffice-p-webapp"
  azurerm_service_plan_webapp   = "howestprime-webapp-p-plan"
  azurerm_linux_web_app_webapp  = "howestprime-webapp-p-web"
}

resource_login_names = {
  howestprime_microservice_movies_db    = "movies_db_user"
  howestprime_microservice_ticketing_db = "ticketing_db_user"
}

howestprime_allowed_ip_ranges = [
  {
    name             = "allow_all"
    start_ip_address = "0.0.0.0"
    end_ip_address   = "255.255.255.255"
  }
]

github_organization = "Howest-TI-Project-BnD"