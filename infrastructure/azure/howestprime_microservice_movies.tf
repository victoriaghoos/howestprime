# 1. Genereer een random wachtwoord
resource "random_password" "movies_db_password" {
  length           = 16
  special          = true
  override_special = "_%@"
}

# 2. Sla dit wachtwoord op in de Key Vault
resource "azurerm_key_vault_secret" "movies_db_password" {
  name         = "movies-db-password"
  value        = random_password.movies_db_password.result
  key_vault_id = azurerm_key_vault.howestprime.id
  depends_on = [
    azurerm_key_vault.howestprime,
    azurerm_postgresql_flexible_server.movies,
    azurerm_postgresql_flexible_server_database.movies
  ]
}

# 3. De PostgreSQL server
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
  lifecycle {
    ignore_changes = [zone]
  }
}

# 4. De database zelf in die server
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