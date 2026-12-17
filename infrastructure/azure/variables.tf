# Declaratiebestand voor alle variabelen en hun datatype.
# Gevoelige variabelen staan met sensitive = true zodat waarden niet zichtbaar zijn in output.

# --- Basis Azure authenticatie ---
variable "howestprime_subscription_id" { 
  type = string 
}

variable "howestprime_tenant_id" { 
  type = string 
}

variable "service_principal_terraform_client_id" { 
  type = string 
}

variable "service_principal_terraform_secret" { 
  type      = string
  sensitive = true 
}

variable "service_principal_terraform_sp_id" { 
  type = string 
}

# --- Algemene project configuratie ---
variable "location" { 
  type    = string
  default = "francecentral" 
}

variable "resource_names" { 
  type = map(string) 
}

# --- Database configuratie ---
variable "resource_login_names" { 
  type = map(string) 
}

variable "howestprime_allowed_ip_ranges" {
  type = list(object({
    name             = string
    start_ip_address = string
    end_ip_address   = string
  }))
}

# --- CloudAMQP (Message Broker) ---
variable "cloudamqp_api_token" { 
  type      = string
  sensitive = true 
}

# --- GitHub configuratie ---
variable "github_token" { 
  type      = string
  sensitive = true 
}

variable "github_organization" { 
  type = string 
}