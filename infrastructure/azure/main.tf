# Hoofdbestand en startpunt van dit Terraform project.
# Dit bestand configureert de providers (azurerm, cloudamqp, azuread, github, random, time)
# en koppelt ze aan de juiste authenticatie en context (subscription, tenant, tokens).

terraform {
  required_version = "1.14.7"
  required_providers {
    #  resources beheerd via Azure Resource Manager in een subscription/resource group — bv. VM's, Storage Accounts, Virtual Networks, App Services.
    azurerm = {
      source  = "hashicorp/azurerm"
      version = "4.61.0"
    }
    # om CloudAMQP resources te beheren
    cloudamqp = {
      source  = "cloudamqp/cloudamqp"
      version = "~> 1.42"
    }
    # om GitHub resources zoals repos en workflows te beheren
    github = {
      source  = "integrations/github"
      version = "~> 6.0"
    }
    # voor willekeurige of unieke waarden
    random = {
      source  = "hashicorp/random"
      version = "~> 3.6"
    }
    #  om Azure AD resources / Service Principals te beheren
    azuread = {
      source  = "hashicorp/azuread"
      version = "~> 2.50"
    }
    # voor resources die met timing of vertraging werken
    time = {
      source  = "hashicorp/time"
      version = "~> 0.12"
    }
  }
}

# configuratie (creds) waarmee terraform de providers echt gebruikt

provider "azurerm" {
  subscription_id = var.howestprime_subscription_id
  tenant_id       = var.howestprime_tenant_id
  client_id       = var.service_principal_terraform_client_id
  client_secret   = var.service_principal_terraform_secret

  resource_providers_to_register = ["Microsoft.App"]

  features {
    key_vault {
      purge_soft_delete_on_destroy          = true
      purge_soft_deleted_secrets_on_destroy = true
    }
  }
}

provider "azuread" {
  tenant_id     = var.howestprime_tenant_id
  client_id     = var.service_principal_terraform_client_id
  client_secret = var.service_principal_terraform_secret
}

provider "cloudamqp" {
  apikey = var.cloudamqp_api_token
}

provider "github" {
  token = var.github_token
  owner = var.github_organization
}