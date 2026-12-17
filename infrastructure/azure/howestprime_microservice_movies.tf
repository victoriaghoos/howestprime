# Microservice Movies: beheert PostgreSQL server/database, secrets en CI/CD variabelen.
# Genereert wachtwoord via random provider en slaat gevoelige waarden op in Key Vault.

# 1. Genereer een random wachtwoord
resource "random_password" "movies_db_password" {
  length           = 16
  special          = true
  override_special = "_%@"
}

# 2. Sla dit wachtwoord op in de Key Vault
# via `depends_on` wacht dit secret totdat de Terraform Service Principal de Key Vault Administrator-rol (`terraform_kv_admin`) heeft gekregen.
resource "azurerm_key_vault_secret" "movies_db_password" {
  name         = "movies-db-password"
  value        = random_password.movies_db_password.result
  key_vault_id = azurerm_key_vault.howestprime.id
  depends_on = [
    azurerm_key_vault.howestprime,
    azurerm_postgresql_flexible_server.movies,
    azurerm_postgresql_flexible_server_database.movies,
    azurerm_role_assignment.terraform_kv_admin
  ]
}

# 3. De PostgreSQL server
// De `azurerm_postgresql_flexible_server` maakt de PostgreSQL-engine (compute, versie, opslag).
// De database wordt aangemaakt met `azurerm_postgresql_flexible_server_database` zodat je meerdere databases of specifieke DB-instellingen binnen dezelfde server kunt beheren.
resource "azurerm_postgresql_flexible_server" "movies" {
  name                   = var.resource_names["azurerm_postgresql_flexible_server_movies"]
  resource_group_name    = azurerm_resource_group.howestprime.name
  location               = azurerm_resource_group.howestprime.location
  version                = "13"
  sku_name               = "B_Standard_B1ms"
  storage_mb             = 32768
  backup_retention_days  = 7
  public_network_access_enabled = true
  
  administrator_login    = var.resource_login_names["howestprime_microservice_movies_db"]
  administrator_password = random_password.movies_db_password.result

  # Lifecycle toegevoegd om zone recreation te voorkomen
  # voorkomt ongewenste downtime of vernietigen van database-server door Terraform bij een update van de infrastructuur
  lifecycle {
    ignore_changes = [zone]
  }
}

# 4. De database zelf in die server
// De `azurerm_postgresql_flexible_server_database` creëert de logische
// database 'movies' binnen de eerder aangemaakte server.
resource "azurerm_postgresql_flexible_server_database" "movies" {
  name      = "movies"
  server_id = azurerm_postgresql_flexible_server.movies.id
  charset   = "UTF8"
}

# 5. Firewall regels
resource "azurerm_postgresql_flexible_server_firewall_rule" "allow_ranges" {
  for_each         = { for rule in var.howestprime_allowed_ip_ranges : rule.name => rule }
  name             = each.value.name
  server_id        = azurerm_postgresql_flexible_server.movies.id
  start_ip_address = each.value.start_ip_address
  end_ip_address   = each.value.end_ip_address
}

locals {
  howestprime_repo_movies = "st-microservice-movies-victoriamarinus"
  dotnet_connection_string = format(
    "Server=%s;Database=movies;Port=%s;User Id=%s;Password=%s;Ssl Mode=Require;",
    azurerm_postgresql_flexible_server.movies.fqdn,
    5432,
    var.resource_login_names["howestprime_microservice_movies_db"],
    random_password.movies_db_password.result
  )

  messagebroker_password_uri = regex("(https://[^/]+/secrets/[^/]+)",
    azurerm_key_vault_secret.messagebroker_password.id)[0]

  psql_password_uri = regex("(https://[^/]+/secrets/[^/]+)",
    azurerm_key_vault_secret.movies_db_password.id)[0]

  howestprime-movies-gh-action-variables = {
    howestprime_movies_p_plsql_login = {
      variable_name = "howestprime_movies_p_psql_login"
      value         = var.resource_login_names["howestprime_microservice_movies_db"]
    }
    howestprime_movies_p_plslq_connection_string = {
      variable_name = "howestprime_movies_p_psql_connection_string"
      value         = local.dotnet_connection_string
    }
    howestprime_wide_messagebroker_login = {
      variable_name = "howestprime_wide_p_messagebroker_login"
      value         = data.cloudamqp_credentials.local-admin.username
    }
    howestprime_wide_keyvault_uri = {
      variable_name = "howestprime_wide_p_keyvault_uri"
      value         = azurerm_key_vault.howestprime.vault_uri
    }
    howestprime_wide_mi_keyvaultreader_uri = {
      variable_name = "howestprime_wide_mi_keyvaultreader_uri"
      value         = azurerm_user_assigned_identity.keyvaultreader.id
    }
    az_tenant_id = {
      variable_name = "az_tenant_id"
      value         = var.howestprime_tenant_id
    }
    az_subscription_id = {
      variable_name = "az_subscription_id"
      value         = var.howestprime_subscription_id
    }
    az_resource_group = {
      variable_name = "az_resource_group"
      value         = azurerm_resource_group.howestprime.name
    }
    az_container_registry = {
      variable_name = "az_container_registry"
      value         = azurerm_container_registry.howestprime.login_server
    }
    az_container_environment = {
      variable_name = "az_container_environment"
      value         = azurerm_container_app_environment.howestprime.name
    }
    howestprime_movies_p_sqlsrv_password_uri = {
      variable_name = "howestprime_movies_p_sqlsrv_password_uri"
      value         = local.psql_password_uri
    }
    howestprime_wide_p_messagebroker_password_uri = {
      variable_name = "howestprime_wide_p_messagebroker_password_uri"
      value         = local.messagebroker_password_uri
    }
    howestprime_wide_p_messagebroker_uri = {
      variable_name = "howestprime_wide_p_messagebroker_hostname"
      value         = cloudamqp_instance.howestprime.host
    }
    howestprime_wide_p_messagebroker_vhost = {
      variable_name = "howestprime_wide_p_messagebroker_vhost"
      value         = cloudamqp_instance.howestprime.vhost
    }
  }

  howestprime-movies-gh-action-secrets = {
    howestprime_wide_ci_service_principal = {
      secret_name = "howestprime_wide_ci_service_principal"
      value       = azuread_application.github_ci_app.client_id
    }
    howestprime_wide_ci_service_principal_password = {
      secret_name = "howestprime_wide_ci_service_principal_password"
      value       = azuread_application_password.github_ci_app_password.value
    }
  }
}

resource "github_actions_variable" "howestprime_movies" {
  for_each      = local.howestprime-movies-gh-action-variables
  repository    = local.howestprime_repo_movies
  variable_name = each.value.variable_name
  value         = each.value.value
}

resource "github_actions_secret" "howestprime_movies" {
  for_each      = local.howestprime-movies-gh-action-secrets
  repository    = local.howestprime_repo_movies
  secret_name   = each.value.secret_name
  plaintext_value = each.value.value
}