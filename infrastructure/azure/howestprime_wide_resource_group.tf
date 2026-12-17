# Gedeelde wide-resource: maakt de centrale Azure Resource Group aan
# waarin de rest van de infrastructuur logisch wordt gegroepeerd.

resource "azurerm_resource_group" "howestprime" {
  name     = var.resource_names["azurerm_resource_group_howestprime"]
  location = var.location
}