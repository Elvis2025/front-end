export type ClientDto = {
    id: number
  firstName: string
  secondName: string | null
  firstLastName: string
  secondLastName: string | null
}

export type AddressDto = {
  id: number | null
  stateId: number
  countryId: number
  description: string
  stateName: string
  countryName: string
}

export type ClientsAddressDto = {
  id: number | null
  clientId: number
  addressId: number | null
}

export type ClientAndAddressDto = {
  client: ClientDto
  address: AddressDto[]
  clientAddress: ClientsAddressDto[]
}
