export type Client = {
  id: number
  firstName: string
  secondName?: string | null
  firstLastName: string
  secondLastName?: string | null
}

export type Country = { id: number; name: string }
export type State = { id: number; countryId: number; name: string }

export type Address = {
  id: number
  stateId: number
  countryId: number
  description: string
  stateName?: string
  countryName?: string
}

export type ClientAddressView = {
  id: number
  stateId: number
  countryId: number
  clientId: number
  addressId: number
  description: string
  stateName: string
  countryName: string
}

export type CreateClientPayload = Omit<Client, 'id'>
export type UpdateClientPayload = Partial<CreateClientPayload>

export type CreateAddressPayload = Omit<Address, 'id' | 'stateName' | 'countryName'>

export type SaveClientAddressPayload = {
  clientId: number
  addressId: number
}
