# Gedeelde wide-resource: LavinMQ message broker via CloudAMQP.
# Haalt credentials op en bewaart het broker-wachtwoord veilig in Azure Key Vault.

# 1. De Message Broker instantie
resource "cloudamqp_instance" "howestprime" {
  name     = var.resource_names["cloudamqp_instance_howestprime"]
  plan     = "lemming"
  region   = "amazon-web-services::eu-west-1"
}

# 2. Data block om de credentials op te halen
data "cloudamqp_credentials" "local-admin" {
  instance_id = cloudamqp_instance.howestprime.id
}

# 3. wachtwoord opslaan in Key Vault
# wacht met schrijven van dit secret totdat Terraform de Key Vault admin-rol heeft toegewezen (zie `terraform_kv_admin`).
resource "azurerm_key_vault_secret" "messagebroker_password" {
  name         = "messagebroker-password"
  value        = data.cloudamqp_credentials.local-admin.password
  key_vault_id = azurerm_key_vault.howestprime.id

  depends_on = [
    azurerm_key_vault.howestprime,
    cloudamqp_instance.howestprime,
    azurerm_role_assignment.terraform_kv_admin
  ]
}